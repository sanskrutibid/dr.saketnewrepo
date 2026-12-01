const fs = require("fs");
const path = require("path");

const dir = "dist/dr.saket/browser";

const exclude = [
  "index.html",
  "about.html",
  "services.html",
  "contact.html",
  "gallery.html",
  "blog.html",
  "appointment.html",
  "location.html"
];

const files = fs.readdirSync(dir).filter(file =>
  file.endsWith(".html") &&
  !exclude.includes(file) &&
  !file.startsWith("knee-replacement-specialist-")
);

for (const [label, regex] of [
  ["TITLE", /<title>(.*?)<\/title>/s],
  ["DESCRIPTION", /<meta name="description" content="(.*?)"/s],
  ["OG IMAGE", /<meta property="og:image" content="(.*?)"/s]
]) {
  const map = new Map();

  for (const file of files) {
    const html = fs.readFileSync(path.join(dir, file), "utf8");
    const value = (html.match(regex) || [])[1] || "MISSING";

    if (!map.has(value)) map.set(value, []);
    map.get(value).push(file);
  }

  console.log("\n" + label + " DUPLICATES:");

  let found = false;
  for (const [value, names] of map) {
    if (names.length > 1) {
      found = true;
      console.log(names.join(", "), "=>", value);
    }
  }

  if (!found) console.log("No duplicates found");
}

console.log("\nCORE SERVICE FILES:", files.length);
