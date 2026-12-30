import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const dist = new URL("../dist/", import.meta.url);
const files = (directory, pattern) => readdirSync(new URL(directory, dist))
  .filter((file) => pattern.test(file))
  .map((file) => directory + "/" + file);

const paths = [
  "index.html", "manifest.webmanifest", "icon.png", "icon-192.png", "apple-touch-icon.png",
  "favicon.svg", "favicon-16.png", "favicon-32.png", "frankie-signature.svg",
  "frankie-cards-symbol.svg", "card-energy-shapes.png", "games/index.json",
  ...files("assets", /\.(js|css)$/),
  ...files("fonts/allo", /\.(woff2|css)$/),
  ...files("games/en", /\.json$/),
  ...files("games/zh", /\.json$/),
];
const worker = readFileSync(new URL("./offline-worker.js", import.meta.url), "utf8");
const hash = createHash("sha256").update(worker);
for (const path of paths) hash.update(path).update(readFileSync(new URL(path, dist)));
const version = hash.digest("hex").slice(0, 16);
const urls = paths.map((path) => path === "index.html" ? "/" : "/" + path);
writeFileSync(new URL("sw.js", dist),
  `const version = "${version}";\nconst urls = ${JSON.stringify(urls)};\n${worker}`);
