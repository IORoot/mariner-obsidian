# Diagrams in your notes

A diagram is a code block whose language is `mariner`:

````md
```mariner
server web "Web"
database db "Orders"
web --> db
```
````

What you can write in it is covered by the [Mariner syntax guide](https://marinerjs.com/syntax/). This page is about using it in Obsidian.

## Where a diagram is drawn

| Where | What you see |
| --- | --- |
| Reading view | The diagram |
| Live preview | The diagram, or its text while you edit it |
| Source mode | The text |
| Exported PDF | [A still picture](#export-to-pdf) |

It works inside a callout or a list too. In a callout, start every line with `>`:

````md
> [!note] The shop
> ```mariner
> server web "Web"
> ```
````

A note can have as many diagrams as you like. Only those on or near the screen are drawn, so a long note stays quick.

## Edit a diagram

In live preview, point at the diagram and select **Edit this block** in its top right corner. Click outside the block to draw it again.

The text is the only thing that can be edited. Moving around in a diagram never changes your note.

If there is a mistake in the text, a message takes the diagram's place and [says where it is](./troubleshooting.md#diagram-error).

## Show one diagram in several notes

Put the diagram in a note of its own, such as `Shop diagram`, and embed that note wherever you want it:

```md
![[Shop diagram]]
```

Change the diagram once, and it changes everywhere.

## Choose the look

Name a renderer in the first line of the block:

```mariner
%%{ renderer: tech }%%
server web "Web"
```

See [pictures of every renderer](https://marinerjs.com/renderers/). The background is part of the look, so it does not follow Obsidian's light or dark theme.

## Choose the opening view

A diagram opens zoomed out far enough to show all of it. To open it somewhere else, save a camera in the first line:

```mariner
%%{ camera: -5,-1,1.5,30 }%%
server web "Web"
```

The numbers are explained in [Camera](https://marinerjs.com/syntax/header#camera).

## Add an icon

Give the web address of an image, and the face of the object to put it on:

```mariner
server web "Web" [icon: https://cdn.simpleicons.org/github on top]
```

The image is fetched each time the diagram is drawn, so it needs a connection. Read [Network use](./settings.md#network-use) before you draw a diagram from someone else. Images stored in your vault can't be used yet.

## Export to PDF

Open the note's **More options** menu (**⋯**) and select **Export to PDF**. Each diagram becomes a still picture that shows all of it, wherever you had moved to on screen.
