import { type App, Plugin, PluginSettingTab, type SettingDefinitionItem } from "obsidian";
import { Diagram, drawPicture } from "./diagram";

const DEFAULT_HEIGHT = 400;

export default class MarinerPlugin extends Plugin {
  height = DEFAULT_HEIGHT;
  private readonly diagrams = new Set<Diagram>();

  async onload() {
    const saved = (await this.loadData()) as { height?: number } | null;
    this.height = saved?.height ?? DEFAULT_HEIGHT;
    this.addSettingTab(new MarinerSettingTab(this.app, this));
    this.registerMarkdownCodeBlockProcessor("mariner", (source, element, context) => {
      // Obsidian waits for this promise before it makes the PDF.
      if (element.closest(".print")) return drawPicture(source, element, this.app.workspace.containerEl);
      const diagram = new Diagram(element, source);
      this.diagrams.add(diagram);
      diagram.register(() => this.diagrams.delete(diagram));
      this.setHeight(diagram);
      context.addChild(diagram);
    });
  }

  async changeHeight(height: number) {
    this.height = height;
    for (const diagram of this.diagrams) this.setHeight(diagram);
    await this.saveData({ height });
  }

  private setHeight(diagram: Diagram) {
    diagram.containerEl.setCssProps({ "--mariner-height": `${this.height}px` });
  }
}

class MarinerSettingTab extends PluginSettingTab {
  constructor(
    app: App,
    private readonly mariner: MarinerPlugin,
  ) {
    super(app, mariner);
  }

  getSettingDefinitions(): SettingDefinitionItem[] {
    return [
      {
        name: "Diagram height",
        desc: "The height of every diagram, in pixels.",
        control: { type: "slider", key: "height", min: 200, max: 1000, step: 50, defaultValue: DEFAULT_HEIGHT },
      },
    ];
  }

  getControlValue(): number {
    return this.mariner.height;
  }

  async setControlValue(_key: string, value: unknown) {
    await this.mariner.changeHeight(Number(value));
  }
}
