# Mariner for Obsidian

![Plugin 0.0.2](https://img.shields.io/badge/Plugin-0.0.2-555) ![Mariner.js 0.7.1](https://img.shields.io/badge/Mariner.js-0.7.1-e03a2f) <!-- versions -->

Write a diagram as text in your note, and see it as an interactive isometric drawing. It is made for infrastructure, software stacks and code: servers, databases, cloud services, networks and what connects them.

The [documentation](https://ioroot.github.io/mariner-obsidian/) covers installing it, a first diagram, and what to do when something is not right.

![A diagram of the internet, a web server and a database in an Obsidian note](docs/images/note.png)

## Use

Put a `mariner` code block in a note:

````markdown
```mariner
cloud internet "Internet"
region eu "EU West" {
  server web "Web"
  database db "Postgres"
}
internet --> web : HTTPS
web ==> db
```
````

It is drawn in reading view and live preview, and as a still picture when you export the note to PDF. If there is a mistake in the text, the note says what and where.

The [Mariner syntax guide](https://ioroot.github.io/mariner-docs/syntax/) covers everything you can draw. To change the look, name a renderer in the first line, such as `%%{ renderer: tech }%%`.

## Move around

Click or tap a diagram to activate it. Until then, scrolling over it scrolls the note.

- **Drag** to move, and use the wheel or pinch to zoom.
- **Reset view** goes back to how it opened.
- **Fullscreen** fills the screen. iPhones don't allow this, so the button isn't there.
- **Click elsewhere**, or press Escape, to go back to the note.

**Settings → Mariner → Diagram height** sets the height of every diagram.

## Not supported yet

- Opening `.mariner` files, or editing a diagram by dragging.
- Icons stored in your vault.
- Switching between levels and layers: a diagram that has them shows the first.
- Labels that open another diagram (`opens:`).

## Network use

The plugin works offline, and sends nothing anywhere. There is one exception that you control: if a diagram's text gives the web address of an icon (`icon: https://…`), that image is fetched from that address when the diagram is drawn. As with any image in a note, its server can then see your IP address, so take care with diagrams from people you don't trust.

## Development

Needs Node 22.18 or later.

```sh
npm install
npm run dev     # rebuild main.js on every change
npm run check   # versions, lint, types, build, and a run in headless Chrome
```

To try it, link `main.js`, `manifest.json` and `styles.css` into `.obsidian/plugins/mariner/` of a test vault.

The documentation site is in [`site/`](site), and is published from `main`.

To release, run the **Release** workflow with a version and one short sentence. It leaves a draft on GitHub; publishing the draft sends it to every user.

## Licence

[MIT](LICENSE). `main.js` also contains [mariner-js](https://github.com/IORoot/mariner.js), [three](https://github.com/mrdoob/three.js), [markdown-it](https://github.com/markdown-it/markdown-it) and [Effect](https://github.com/Effect-TS/effect) (MIT), [DOMPurify](https://github.com/cure53/DOMPurify) (Apache 2.0 or MPL 2.0) and [elkjs](https://github.com/kieler/elkjs) (EPL 2.0; its source is at that link).
