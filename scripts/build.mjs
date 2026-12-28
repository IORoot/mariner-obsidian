/** Builds main.js, the plugin with everything in it but Obsidian's own API. */
import { context } from "esbuild";

const watch = process.argv.includes("--watch");
const build = await context({
  entryPoints: ["src/main.ts"],
  outfile: "main.js",
  bundle: true,
  minify: !watch,
  format: "cjs",
  platform: "browser",
  target: "es2022",
  charset: "utf8",
  external: ["obsidian"],
  legalComments: "eof",
  logLevel: "info",
});
if (watch) await build.watch();
else {
  await build.rebuild();
  await build.dispose();
}
