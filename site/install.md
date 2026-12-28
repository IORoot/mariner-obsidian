# Install

You need Obsidian 1.13.0 or later. To see yours, open **Settings → General**.

Mariner is not in Obsidian's own list of community plugins yet, so searching for it there finds nothing. There are two ways to install it:

- [With BRAT](#with-brat), a plugin that installs other plugins from GitHub. It also keeps Mariner up to date.
- [By hand](#by-hand), by copying three files into your vault.

## With BRAT

1. In Obsidian, open **Settings → Community plugins**. If Restricted mode is on, turn it off.
2. Select **Browse**, search for **BRAT**, then install and enable it.
3. Open the command palette with Cmd+P, or Ctrl+P on Windows and Linux, and run **BRAT: Plugins: Add a beta plugin for testing (with or without version)**.
4. Under **Repository**, enter `IORoot/mariner-obsidian`.
5. Under **Select a version**, choose **Latest version**.
6. Select **Add plugin**.

## By hand

1. Download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/IORoot/mariner-obsidian/releases/latest).
2. In your vault's folder, open `.obsidian/plugins` and make a folder in it called `mariner`. Make the `plugins` folder too if there is none. `.obsidian` is hidden: press Cmd+Shift+. to see it on a Mac.
3. Put the three files in the `mariner` folder:

   ```text
   Your vault/
     .obsidian/
       plugins/
         mariner/
           main.js
           manifest.json
           styles.css
   ```

4. Restart Obsidian.
5. Open **Settings → Community plugins**. If Restricted mode is on, turn it off.
6. Under **Installed plugins**, switch on **Mariner**.

## Check that it worked

Put this in a note:

````md
```mariner
server web "Web"
```
````

Click outside the block, and a server appears. If it doesn't, see [Troubleshooting](./troubleshooting.md#a-block-stays-as-text). If it does, go on to [Getting started](./getting-started.md).

## Update

**With BRAT:** run **BRAT: Plugins: Check for updates to all beta plugins and UPDATE** from the command palette. To have it done for you, switch on **Auto-update plugins at startup** in BRAT's settings.

**By hand:** replace the three files with those of the [latest release](https://github.com/IORoot/mariner-obsidian/releases/latest), and restart Obsidian. Leave `data.json` in the folder: it holds your settings.

The [changelog](./changelog.md) lists what is new.

## Remove

In **Settings → Community plugins**, uninstall **Mariner**. Your notes are not changed: each diagram stays in them as a code block.
