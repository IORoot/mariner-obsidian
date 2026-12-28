# Getting started

In this tutorial you draw a small shop: a web server, its database, and the internet in front of them. It uses a new note, and takes nothing but typing.

![The finished note, with the diagram between two lines of text](/images/note.png)

[Install the plugin](./install.md) first.

## 1. Draw two things

Make a new note called `Shop`, and paste this into it:

````md
```mariner
server web "Web"
database db "Orders"
web --> db
```
````

Click outside the block. A server and a database appear, with an arrow from one to the other.

How to read it:

- `server web "Web"` is a kind of object, its **id**, and the name to show.
- `web --> db` is a link. It uses the ids, not the names.

You did not say where anything goes. Mariner works that out.

## 2. Change it

Point at the diagram and select **Edit this block**, the button in its top right corner. The text comes back.

Put both objects in a region, and add the internet:

````md
```mariner
cloud internet "Internet"
region eu "EU West" {
  server web "Web"
  database db "Orders"
}
internet --> web : HTTPS
web ==> db
```
````

Click outside the block again.

- `region eu "EU West" { … }` is an area with objects inside it.
- `: HTTPS` puts a label on a link.
- `==>` is a thicker arrow than `-->`.

## 3. Move around

Click the diagram to activate it. Until you do, scrolling over it scrolls the note.

1. Drag to move the diagram.
2. Scroll the mouse wheel, or pinch, to zoom.
3. Right-drag to turn it.
4. Select **Reset view** to go back to how it opened.
5. Press Escape to go back to the note.

## 4. Change the look

Edit the block, and add this as its first line:

```mariner
%%{ renderer: tech }%%
```

![The same diagram, drawn in the tech style](/images/renderer.png)

There are more looks to choose from: see [pictures of each](https://marinerjs.com/renderers/). To go back to the first one, delete the line.

## 5. Make a mistake

Edit the block, and change `web ==> db` to `web ==> database`. In place of the diagram you now see:

```text
Diagram error
8:9: Unknown link target "database"
```

That is line 8 of the block, at the 9th character: nothing has the id `database`. Change it back to `db`, and the diagram returns.

## Next steps

- [Diagrams in your notes](./diagrams.md): callouts, embeds and PDFs.
- [Look around a diagram](./looking-around.md): every mouse, trackpad and touch control.
- [Diagram syntax](https://marinerjs.com/syntax/): everything you can write, with the [kinds of object](https://marinerjs.com/syntax/entity-types) you can draw.
- [The playground](https://marinerjs.com/playground/): arrange a diagram by dragging, then copy its text into your note.
