# Mariner for Obsidian: design

A community plugin that draws ` ```mariner ` code blocks in a note as live diagrams, with `mariner-js` bundled so that it works offline.

## Behaviour

- **Read-only and live.** A reader can pan, orbit, zoom, select and collapse. The only way to change a diagram is to change its text.
- **Click to activate**, as in `mariner-viewer`. Until then a shield lies over the diagram, so the wheel and swipes scroll the note. Its hint, "Click or tap to activate", shows only while the pointer is over the diagram or the keyboard is on it; a touch screen, which has no hover, always shows it. A click outside, or Escape, deactivates it.
- **Fullscreen button**, already active in fullscreen. No button where the device can't fullscreen an element (iPhone).
- **One setting**: the height of diagrams, 400px by default. A change applies to open notes at once. The look stays in the diagram's own header (`%%{ renderer: tech }%%`).
- **Opens fitted**: zoomed out if need be to show everything, unless the header saves a camera. "Reset view" goes back to that.
- **Mistakes** show Mariner's own error box in place of the diagram, at its own height.
- **PDF export** gets a still picture of the whole diagram.

## Only what is on screen is drawn

Browsers keep about 16 WebGL contexts and drop the oldest beyond that. A diagram is drawn when it comes within 200px of the screen and disposed when it leaves. Its layout, camera and collapsed platforms are kept, so it comes back as it was.

## PDF export

Obsidian renders the note again inside `.print`, in a hidden window, and waits for the promise that a code block processor returns. A block in there is drawn in the main window, off screen, exported with `exportPng({ area: "whole" })`, and replaced by an `<img>` with a data URL (mobile hands the page to the system as text, where a blob URL would be dead). Pictures are made one at a time, for the same limit on contexts.

## Network

None by the plugin itself. A diagram whose text names an icon by URL makes the app fetch that image. The README says so, as Obsidian's policies require.

## Releases

A `mariner-js` release starts `update-mariner.yml` here, which commits the new version if the checks pass. A plugin release is started by hand (`release.yml`): it bumps the version, builds, attests the files and leaves a **draft** GitHub release for a person to publish, because publishing sends it to every user.

## Verification

`npm run check` loads the built `main.js` in headless Chrome against a small stand-in for Obsidian's API: drawing, the error box, activation, disposing and redrawing, and the PDF picture. Reading view, live preview, fullscreen and PDF export are tried by hand in a throwaway vault. Neither proves phones or Obsidian's review.

## Not in version 1

`.mariner` files, editing by dragging, icons from the vault, a renderer dropdown, a height for each diagram, following `opens:` labels, and a way to switch level or layer (the first is shown).
