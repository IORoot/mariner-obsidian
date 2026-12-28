# Troubleshooting

## Mariner is not in the list of plugins

- **When you browse community plugins:** it is not there yet. [Install it](./install.md) another way.
- **Under Installed plugins:** the folder must be `.obsidian/plugins/mariner` in this vault, with `manifest.json` directly inside it. Each vault has its own plugins. Restart Obsidian after copying the files.

## A block stays as text

- Mariner has to be switched on in **Settings → Community plugins**, with Restricted mode off.
- The first line has to be three backticks and `mariner`, in lower case, with nothing between them.
- In live preview, the text shows while the cursor is in the block. Click outside it.
- Source mode always shows text. Turn it off in the note's **More options** menu (**⋯**).

## "Diagram error" {#diagram-error}

There is a mistake in the diagram's text. The numbers say where: `2:9` is the 9th character of line 2, counting from the line after ` ```mariner `.

| Message | What to do |
| --- | --- |
| `Unknown entity type "widget"` | The first word of the line is not a [kind of object](https://marinerjs.com/syntax/entity-types). |
| `Unknown link target "db"` | Nothing has that id. Check the spelling, and use the id rather than the name. |
| `Duplicate id "web"` | Two objects have the same id. Change one of them. |

The syntax guide lists [more messages](https://marinerjs.com/syntax/errors).

## The wheel scrolls the note instead of zooming

Click the diagram to [activate it](./looking-around.md#activate-it) first.

## Some labels are missing

Labels that would overlap are hidden. Zoom in, fill the screen, or make diagrams taller with [**Diagram height**](./settings.md#settings).

## An icon does not show

- It has to be the web address of an image. Names such as `star`, and files in your vault, do not work.
- You have to be online.

## The diagram is light in a dark theme

The background comes from the diagram's renderer, not from Obsidian. [Choose another look](./diagrams.md#choose-the-look).

## There is no Fullscreen button

iPhones don't allow it. See [Fill the screen](./looking-around.md#fill-the-screen).

## It is something else

[Open an issue](https://github.com/IORoot/mariner-obsidian/issues), with the text of the diagram and your versions of Obsidian and Mariner.
