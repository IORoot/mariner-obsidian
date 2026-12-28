# Settings and limits

## Settings

There is one setting, in **Settings → Mariner**:

| Setting | What it does | Default |
| --- | --- | --- |
| **Diagram height** | The height of every diagram, from 200 to 1000 pixels. Open notes change at once. | 400 |

A diagram is always as wide as the text of the note. Its look is set [in the diagram itself](./diagrams.md#choose-the-look).

## Network use

The plugin works offline, and sends nothing anywhere.

There is one exception, which you control. If a diagram's text gives the web address of an icon (`icon: https://…`), that image is fetched from that address when the diagram is drawn. As with any image in a note, its server can then see your IP address, so take care with diagrams from people you don't trust.

## Not supported yet

- Opening `.mariner` files, or editing a diagram by dragging. The [playground](https://marinerjs.com/playground/) does both.
- Icons stored in your vault.
- Switching between levels and layers: a diagram that has them shows the first.
- Labels that open another diagram (`opens:`).

Is something else missing? [Open an issue](https://github.com/IORoot/mariner-obsidian/issues).
