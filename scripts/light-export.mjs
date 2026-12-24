// Next has already emitted all three pages. The site uses regular anchors, so
// only the menu needs hydration. Keep the native intro script and JSON-LD.
import { build } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";

const {
  outputFiles: [bundle],
} = await build({
  stdin: {
    contents: `
   import {hydrate} from "preact";
   import Menu from "./app/menu/Menu";
   hydrate(<><h1 className="sr-only">Sufret Beirut menu</h1><Menu /></>,document.getElementById("content"))
 `,
    resolveDir: process.cwd(),
    loader: "tsx",
  },
  alias: { react: "preact/compat" },
  jsx: "automatic",
  jsxImportSource: "preact",
  platform: "browser",
  target: "es2020",
  bundle: true,
  minify: true,
  write: false,
  define: {
    "process.env.NEXT_PUBLIC_SITE_URL": JSON.stringify(
      process.env.NEXT_PUBLIC_SITE_URL || "",
    ),
  },
});
const name =
  "menu-" +
  createHash("sha256").update(bundle.contents).digest("hex").slice(0, 12) +
  ".js";
await writeFile("out/" + name, bundle.contents);
for (const page of ["", "menu/", "visit/"]) {
  const file = "out/" + page + "index.html";
  let html = await readFile(file, "utf8");
  html = html
    .replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/g, (tag, attrs, body) => {
      if (attrs.includes('src="/_next/') || body.includes("self.__next_f"))
        return "";
      return tag;
    })
    .replace(/<link\b[^>]*as="script"[^>]*>/g, "");
  if (
    !html.includes("application/ld+json") ||
    !html.includes("dataset.sunrise") ||
    html.includes("/_next/static/chunks/")
  )
    throw Error("Review static export for " + file);
  if (page === "menu/") {
    if (!html.includes('id="content"') || !html.includes('class="menu-wrap"'))
      throw Error("Missing menu");
    html = html.replace(
      "</head>",
      '<script defer src="/' + name + '"></script></head>',
    );
  }
  await writeFile(file, html);
}
console.log(
  "Optimized static export. Interactive menu bundle:",
  bundle.contents.length,
  "bytes.",
);
