import { arrayBufferToBase64, MarkdownRenderChild } from "obsidian";
import { type Camera, type MarinerMap, parse, render, type View } from "mariner-js";

/** The library's scale at zoom 1, and the tilt of its isometric view. */
const PIXELS_PER_UNIT = 8;
const TILT = Math.atan(Math.SQRT1_2);

/** `map` with the camera it opens at: the one its header saves, or else one zoomed out if need be to show it all. */
const fitted = (map: MarinerMap, { clientWidth, clientHeight }: HTMLElement): MarinerMap => {
  if (map.header?.camera) return map;
  const across = (from: "x" | "y" | "z", size: "width" | "depth" | "height") =>
    Math.max(...map.nodes.map((node) => node.position[from] + node.size[size])) -
    Math.min(...map.nodes.map((node) => node.position[from]));
  // The ground seen corner on: as wide as both its sides, each at 45°.
  const wide = (across("x", "width") + across("y", "depth")) * Math.SQRT1_2;
  const high = wide * Math.sin(TILT) + across("z", "height") * Math.cos(TILT);
  // The margin leaves room for labels and for links that go round the outside.
  const fits = (0.9 / PIXELS_PER_UNIT) * Math.min(clientWidth / wide, clientHeight / high);
  // With no nodes there is nothing to fit.
  const camera = { panX: 0, panY: 0, zoom: fits > 0 ? Math.min(1, fits) : 1, yaw: 0 };
  return { ...map, header: { ...map.header, camera } };
};

/** One code block, drawn live while it is on or near the screen. */
export class Diagram extends MarkdownRenderChild {
  /** Holds everything the reader sees. Its place is in the code block, but for while it is fullscreen. */
  private readonly stage: HTMLElement;
  private readonly box: HTMLElement;
  private readonly shield: HTMLElement;
  private readonly fullscreen?: HTMLElement;
  private map?: MarinerMap;
  private view?: View;
  /** How the reader left the diagram when it was last taken down. */
  private left?: { readonly camera: Camera; readonly collapsed: readonly string[] };
  private near = false;
  private drawing = false;
  /** Ends the page-wide listeners of an active diagram. */
  private active?: AbortController;

  constructor(
    element: HTMLElement,
    private readonly source: string,
  ) {
    super(element);
    element.addClass("mariner-diagram");
    element.setAttrs({ role: "group", "aria-label": "Mariner diagram" });
    this.stage = element.createDiv("mariner-stage");
    this.box = this.stage.createDiv("mariner-box");
    // Lies over an inactive diagram, so that wheel and swipe find nothing that would keep them from the note.
    this.shield = this.stage.createEl("button", { cls: "mariner-shield", attr: { type: "button" } });
    this.shield.createSpan({ text: "Click or tap to activate" });
    // iPhones can't fullscreen an element.
    if (element.doc.fullscreenEnabled)
      this.fullscreen = this.stage.createEl("button", {
        cls: "mariner-fullscreen",
        text: "Fullscreen",
        attr: { type: "button" },
      });
  }

  onload() {
    this.registerDomEvent(this.shield, "click", () => this.activate());
    if (this.fullscreen) this.registerDomEvent(this.fullscreen, "click", () => this.toggleFullscreen());
    const observer = new IntersectionObserver(
      (entries) => {
        this.near = entries.at(-1)?.isIntersecting ?? false;
        if (this.near) void this.draw();
        else this.takeDown();
      },
      { rootMargin: "200px" },
    );
    observer.observe(this.stage);
    this.register(() => observer.disconnect());
  }

  onunload() {
    this.near = false;
    this.deactivate();
    this.takeDown();
  }

  private async draw() {
    if (this.view || this.drawing) return;
    this.drawing = true;
    // A source that can't be laid out is for `render`, which shows what is wrong.
    this.map ??= await parse(this.source).then(
      (map) => fitted(map, this.box),
      () => undefined,
    );
    this.view = await render(this.map ?? this.source, this.box);
    this.drawing = false;
    // The library has put its error in the box instead: leave that free to be scrolled and copied.
    this.containerEl.toggleClass("mariner-failed", !this.view);
    if (!this.view) return;
    if (this.left) {
      this.view.setCamera(this.left.camera);
      this.view.setCollapsed(this.left.collapsed, true);
    }
    // It may have left the screen, or the note been closed, in the meantime.
    if (!this.near) this.takeDown();
  }

  /** Frees the diagram's WebGL context, of which a browser keeps only about 16. */
  private takeDown() {
    if (!this.view) return;
    const { camera, collapsed } = this.view.getViewState();
    this.left = { camera, collapsed };
    this.view.dispose();
    this.view = undefined;
    this.box.empty();
  }

  private toggleFullscreen() {
    const { doc } = this.stage;
    if (doc.fullscreenElement === this.stage) return void doc.exitFullscreen();
    this.activate();
    // Obsidian may take a part of a note off the page when the window resizes, which would end fullscreen.
    doc.body.append(this.stage);
    this.stage.requestFullscreen().catch(() => this.deactivate());
  }

  private activate() {
    this.shield.hide();
    if (this.active) return;
    this.active = new AbortController();
    const { doc } = this.stage;
    const options = { capture: true, signal: this.active.signal };
    const isFullscreen = () => doc.fullscreenElement === this.stage;
    // Not "click", which iOS keeps from the document for most of a page; a swipe that scrolls ends in "pointercancel".
    doc.addEventListener(
      "pointerup",
      (event) => {
        if (!isFullscreen() && !event.composedPath().includes(this.stage)) this.deactivate();
      },
      options,
    );
    doc.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Escape") return;
        if (isFullscreen()) void doc.exitFullscreen();
        else this.deactivate();
      },
      options,
    );
    doc.addEventListener(
      "fullscreenchange",
      () => {
        this.fullscreen?.setText(isFullscreen() ? "Exit fullscreen" : "Fullscreen");
        if (!isFullscreen()) this.deactivate();
      },
      options,
    );
  }

  private deactivate() {
    this.active?.abort();
    this.active = undefined;
    this.shield.show();
    if (this.stage.parentElement !== this.containerEl) this.containerEl.append(this.stage);
  }
}

/** Pictures are drawn one at a time, so that a long note doesn't run out of WebGL contexts. */
let queue: Promise<void> = Promise.resolve();

/** Puts a still picture of the whole diagram in `element`, for a page that is about to be printed. */
export const drawPicture = (source: string, element: HTMLElement, page: HTMLElement): Promise<void> => {
  const drawn = queue.then(async () => {
    // Drawn on the app's own page: the one being printed is a hidden window, which has no size to draw in.
    const host = page.createDiv("mariner-offscreen");
    const view = await render(source, host, { animate: false });
    try {
      if (!view) return void element.append(...Array.from(host.childNodes));
      const picture = await view.exportPng({ area: "whole", scale: 2 });
      const image = element.createEl("img", { cls: "mariner-picture", attr: { alt: "Mariner diagram" } });
      // A data URL, as mobile hands the page to the system as text.
      image.src = `data:image/png;base64,${arrayBufferToBase64(await picture.arrayBuffer())}`;
      await image.decode();
    } finally {
      view?.dispose();
      host.remove();
    }
  });
  queue = drawn.catch(() => {});
  return drawn;
};
