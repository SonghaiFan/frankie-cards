import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const dist = new URL("../dist/", import.meta.url);
const read = (path) => readFileSync(new URL(path, dist), "utf8");
const escape = (value) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;")
  .replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const home = read("index.html");
const base = "https://cards.songhai.site/";
const pages = new Set();

for (const file of JSON.parse(read("games/index.json")).games) {
  const en = JSON.parse(read("games/en/" + file));
  const zh = JSON.parse(read("games/zh/" + file.replace(/\.json$/, "-CN.json")));
  if ([en, zh].some((game) => game.app.type === "premium")) continue;
  const id = en.testID;
  if (id !== zh.testID || !/^[a-z0-9-]+$/.test(id) || pages.has(id)) {
    throw new Error("Expected a unique bilingual pack id for " + file);
  }
  pages.add(id);
  const url = base + "packs/" + id + "/";
  const title = escape(en.app.title + " · " + zh.app.title + " | Frankie Cards");
  const description = escape(en.app.subtitle + " · " + zh.app.subtitle);
  const html = home
    .replace(/<title>.*?<\/title>/, () => "<title>" + title + "</title>")
    .replace(/((?:og:title|twitter:title)" content=")[^"]*"/g, (_, start) => start + title + '"')
    .replace(/(description" content=")[^"]*"/g, (_, start) => start + description + '"')
    .replaceAll('"' + base + '"', '"' + url + '"')
    .replace(/<h1>.*?<\/h1>/, () => "<h1>" + title + "</h1><p>" + description + "</p>");
  const directory = new URL("packs/" + id + "/", dist);
  mkdirSync(directory, { recursive: true });
  writeFileSync(new URL("index.html", directory), html);
}
const entries = [...pages].map((id) => '  <url><loc>' + base + 'packs/' + id + '/</loc></url>');
writeFileSync(new URL("sitemap.xml", dist), read("sitemap.xml").replace("</urlset>", entries.join("\n") + "\n</urlset>"));
console.log("Published " + pages.size + " public pack pages");
