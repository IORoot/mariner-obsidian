/**
 * Loads the built main.js in headless Chrome, against a small stand-in for the parts of
 * Obsidian it uses, and checks what a reader relies on. Fails on any console error or
 * warning. Set CHROME to use a particular browser.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";

const findChrome = () => {
  if (process.env.CHROME) return process.env.CHROME;
  const cache = join(homedir(), "Library/Caches/ms-playwright");
  for (const build of existsSync(cache)
    ? readdirSync(cache).filter((d) => d.startsWith("chromium_headless_shell-"))
    : []) {
    const folder = readdirSync(join(cache, build)).find((d) => d.startsWith("chrome-"));
    if (folder) return join(cache, build, folder, "chrome-headless-shell");
  }
  const installed = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ];
  const found = installed.find((path) => existsSync(path));
  if (!found) throw new Error("No Chrome found: set CHROME to its path");
  return found;
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Stands in for Obsidian: its DOM helpers, and the classes that main.js extends. */
const standIn = () => {
  const create = (parent, tag, options = {}) => {
    const { cls, text, attr = {} } = typeof options === "string" ? { cls: options } : options;
    const made = parent.ownerDocument.createElement(tag);
    if (cls) made.className = cls;
    if (text) made.textContent = text;
    made.setAttrs(attr);
    parent.append(made);
    return made;
  };
  Object.assign(HTMLElement.prototype, {
    createEl(tag, options) { return create(this, tag, options); },
    createDiv(options) { return create(this, "div", options); },
    createSpan(options) { return create(this, "span", options); },
    addClass(name) { this.classList.add(name); },
    toggleClass(name, on) { this.classList.toggle(name, on); },
    setAttrs(attrs) { for (const [name, value] of Object.entries(attrs)) this.setAttribute(name, value); },
    setCssProps(props) { for (const [name, value] of Object.entries(props)) this.style.setProperty(name, value); },
    setText(text) { this.textContent = text; },
    find(selector) { return this.querySelector(selector); },
    empty() { this.replaceChildren(); },
    show() { this.style.display = ""; },
    hide() { this.style.display = "none"; },
  });
  Object.defineProperty(Node.prototype, "doc", { get() { return this.ownerDocument; } });
  class Component {
    #ends = [];
    register(end) { this.#ends.push(end); }
    registerDomEvent(element, type, listener) {
      element.addEventListener(type, listener);
      this.register(() => element.removeEventListener(type, listener));
    }
    unload() { this.onunload?.(); for (const end of this.#ends) end(); }
  }
  window.saved = null;
  const obsidian = {
    MarkdownRenderChild: class extends Component { constructor(element) { super(); this.containerEl = element; } },
    Plugin: class extends Component {
      app = { workspace: { containerEl: document.body } };
      loadData() { return Promise.resolve(window.saved); }
      saveData(data) { window.saved = data; return Promise.resolve(); }
      addSettingTab(tab) { window.tab = tab; }
      registerMarkdownCodeBlockProcessor(language, process) { window.process = process; }
    },
    PluginSettingTab: class {},
    arrayBufferToBase64: (buffer) => btoa(Array.from(new Uint8Array(buffer), (byte) => String.fromCharCode(byte)).join("")),
  };
  window.module = { exports: {} };
  window.require = (name) => obsidian[name] ?? (name === "obsidian" ? obsidian : undefined);
  /** Draws `source` as a code block in `parent`, and returns what to unload when the note closes. */
  window.block = (id, source, parent = document.getElementById("note")) => {
    const element = parent.createDiv();
    element.id = id;
    const children = [];
    const result = window.process(source, element, { addChild(child) { children.push(child); child.onload(); } });
    return { children, result };
  };
  window.canvases = () => document.querySelectorAll("canvas").length;
  window.draws = (id, label) =>
    document.getElementById(id).querySelector("canvas")?.width > 0 && document.getElementById(id).textContent.includes(label);
};

const PAGE = `<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><link rel="stylesheet" href="/styles.css">
<body><div id="note"></div><div class="print" id="print"></div>
<script>(${standIn})()</script><script src="/main.js"></script>
<script>window.plugin = new (module.exports.default)(); window.ready = plugin.onload();</script>`;

const server = createServer(({ url }, response) => {
  const type = { "/main.js": "text/javascript", "/styles.css": "text/css" }[url];
  response.setHeader("Content-Type", type ?? "text/html");
  response.end(type ? readFileSync(new URL(`..${url}`, import.meta.url)) : PAGE);
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const profile = mkdtempSync(join(tmpdir(), "mariner-obsidian-check-"));
const chrome = spawn(
  findChrome(),
  [
    "--headless",
    "--remote-debugging-port=0",
    "--use-angle=default",
    "--enable-unsafe-swiftshader",
    // A build machine has no mouse, and Chrome would take it for a touch screen.
    "--blink-settings=primaryHoverType=2,availableHoverTypes=2",
    `--user-data-dir=${profile}`,
    "about:blank",
  ],
  { stdio: "ignore", detached: true },
);
const problems = [];
let failures = 0;

try {
  const portFile = join(profile, "DevToolsActivePort");
  for (let i = 0; i < 300 && !existsSync(portFile); i++) await sleep(100);
  const port = readFileSync(portFile, "utf8").split("\n")[0];
  const pages = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const socket = new WebSocket(pages.find((page) => page.type === "page").webSocketDebuggerUrl);
  await new Promise((resolve) => (socket.onopen = resolve));

  let id = 0;
  const pending = new Map();
  socket.onmessage = ({ data }) => {
    const { id, error, result, method, params } = JSON.parse(data);
    pending.get(id)?.({ error, result });
    if (method === "Runtime.exceptionThrown")
      problems.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
    if (method === "Runtime.consoleAPICalled" && ["error", "warning", "assert"].includes(params.type))
      problems.push(params.args.map((arg) => arg.value ?? arg.description).join(" "));
    // What the browser itself reports, such as a file that could not be fetched. Its GPU driver's
    // performance notes (GL Driver Message) depend on the machine, so they are not the site's.
    if (method === "Log.entryAdded" && ["error", "warning"].includes(params.entry.level) && !params.entry.text.includes("GL Driver Message"))
      problems.push(`${params.entry.text} ${params.entry.url ?? ""}`);
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      pending.set(++id, ({ error, result }) =>
        error ? reject(new Error(`${method}: ${error.message}`)) : resolve(result),
      );
      socket.send(JSON.stringify({ id, method, params }));
    });
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };

  const check = (name, passed) => {
    console.log(`${passed ? "ok  " : "FAIL"} ${name}`);
    if (!passed) failures++;
  };
  /** Waits up to 10 s for `expression` to be truthy, then records whether it was. */
  const expect = async (name, expression) => {
    let passed = false;
    for (let i = 0; i < 100 && !(passed = await evaluate(expression)); i++) await sleep(100);
    check(name, passed);
  };
  await send("Runtime.enable");
  await send("Log.enable");
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1000, height: 800, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: `http://127.0.0.1:${server.address().port}/` });
  for (let i = 0; i < 100 && !(await evaluate("Boolean(window.ready)")); i++) await sleep(100);
  await evaluate("ready");
  await evaluate(`window.source = 'cloud internet "Internet"\\nregion eu "EU West" {\\n  server web "Web"\\n}\\ninternet --> web : HTTPS'; 0`);

  await evaluate("window.first = block('first', source); 0");
  await expect("a code block becomes a diagram", "draws('first', 'Web')");
  check("it has the default height", await evaluate("document.getElementById('first').clientHeight === 400"));
  await evaluate("tab.setControlValue('height', 300)");
  check("a new height applies at once and is saved", await evaluate("document.getElementById('first').clientHeight === 300 && saved.height === 300"));

  const at = (x, y) => evaluate(`document.elementFromPoint(${x}, ${y})?.closest("canvas, .mariner-shield")?.tagName`);
  const click = async (x, y) => {
    for (const type of ["mousePressed", "mouseReleased"])
      await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
  };
  check(
    "Reset view is clear of the corner where Obsidian has its edit button",
    await evaluate("document.querySelector('#first [data-mariner=reset]').getBoundingClientRect().top > 200"),
  );
  check("an inactive diagram's fullscreen button can be clicked", await evaluate("document.elementFromPoint(40, 25)?.className === 'mariner-fullscreen'"));
  check("an inactive diagram is covered", (await at(60, 250)) === "BUTTON");
  const hint = () => evaluate("getComputedStyle(document.querySelector('#first .mariner-shield span')).visibility");
  const hover = (x, y) => send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
  await hover(60, 700);
  check("its hint is hidden while the pointer is elsewhere", (await hint()) === "hidden");
  await hover(60, 250);
  check("and shows on hover", (await hint()) === "visible");
  await click(60, 250);
  check("a click activates it", (await at(60, 250)) === "CANVAS");
  await click(60, 700);
  check("a click elsewhere deactivates it", (await at(60, 250)) === "BUTTON");

  await click(40, 25);
  await expect("the fullscreen button fills the screen", "document.fullscreenElement?.querySelector('canvas')?.clientHeight === innerHeight");
  // Obsidian does this to a part of a note when the window resizes.
  await evaluate("(() => { const block = document.getElementById('first'), next = block.nextSibling; block.remove(); document.getElementById('note').insertBefore(block, next); })()");
  await sleep(300);
  check("it stays so if its block leaves the page for a moment", await evaluate("Boolean(document.fullscreenElement?.querySelector('canvas'))"));
  await click(40, 25);
  await expect("the same button goes back to the note", "!document.fullscreenElement && draws('first', 'Web')");
  check("and the diagram is covered again", (await at(60, 250)) === "BUTTON");

  await evaluate("block('wrong', 'server web [nonsense'); 0");
  await expect("a mistake shows an error", "document.querySelector('#wrong [role=alert]')?.textContent.length > 20");
  check("an error is only as tall as its text", await evaluate("document.getElementById('wrong').clientHeight < 200"));

  await evaluate("first.children[0].view.setCamera({ panX: 1, panY: 2, zoom: 0.5, yaw: 0 })");
  await evaluate("document.getElementById('note').prepend(Object.assign(document.createElement('div'), { id: 'gap', style: 'height: 3000px' }))");
  await expect("a diagram off the screen is taken down", "canvases() === 0");
  await evaluate("document.getElementById('gap').remove()");
  await expect("it is drawn again when it comes back", "draws('first', 'Web')");
  check("it keeps its camera", await evaluate("first.children[0].view.getViewState().camera.zoom === 0.5"));

  const before = await evaluate("canvases()");
  await evaluate("Promise.all(['a', 'b'].map((id) => block(id, source, document.getElementById('print')).result))");
  check(
    "a printed note gets pictures, ready once the promise resolves",
    await evaluate("[...document.querySelectorAll('#print img')].filter((image) => image.naturalWidth > 200).length === 2"),
  );
  check("nothing is left behind by the pictures", await evaluate(`canvases() === ${before} && !document.querySelector('.mariner-offscreen')`));
  await evaluate("block('bad-print', 'server web [nonsense', document.getElementById('print')).result");
  check("a printed mistake shows its error", await evaluate("Boolean(document.querySelector('#bad-print [role=alert]'))"));

  await evaluate("first.children[0].unload()");
  check("closing the note takes the diagram down", await evaluate("canvases() === 0"));
} finally {
  // Chrome's helper processes outlive the main one and keep writing to the profile, so stop the whole group.
  const gone = new Promise((resolve) => chrome.once("exit", resolve));
  try {
    process.kill(-chrome.pid, "SIGKILL");
  } catch {} // Already gone.
  await Promise.race([gone, sleep(5000)]);
  // A temp profile still busy here must not fail the check.
  try {
    rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  } catch (error) {
    console.warn(`Could not remove ${profile}: ${error.message}`);
  }
  server.close();
}

if (failures && problems.length) console.log(`\nConsole:\n${[...new Set(problems)].join("\n")}`);
if (failures) {
  console.error(`\n${failures} check(s) failed`);
  process.exitCode = 1;
}
