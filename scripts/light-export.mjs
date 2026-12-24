// Next has already emitted all three pages. The site uses regular anchors, so
// only the menu needs hydration. Keep the native intro script and JSON-LD.
import { build } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";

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
    "process.env.VERCEL_PROJECT_PRODUCTION_URL": JSON.stringify(
      process.env.VERCEL_PROJECT_PRODUCTION_URL || "",
    ),
  },
});
// The script goes inside the page. Vercel publishes only the files Next itself
// listed, so a separate bundle added here returns 404 and no button works.
const script = bundle.text
  .replace(/<\/script/gi, "<\\/script")
  .replace(/<!--/g, "\\x3c!--");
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
    if (!html.includes("</body>")) throw Error("Missing body");
    html = html.replace(
      "</body>",
      () => "<script>" + script + "</script></body>",
    );
  }
  await writeFile(file, html);
}
console.log(
  "Optimized static export. Interactive menu bundle:",
  bundle.contents.length,
  "bytes.",
);
