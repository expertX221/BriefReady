import fs from "node:fs";
let notices = "";
for (const [path, entry] of Object.entries(
  JSON.parse(fs.readFileSync("package-lock.json")).packages,
)) {
  if (!path || !fs.existsSync(path)) continue;
  let files = fs
    .readdirSync(path)
    .filter((s) => /^(licen[sc]e|notice|ofl|copying)(\..*)?$/i.test(s));
  notices += "\n\n" + path + " " + entry.version + " " + entry.license + "\n";
  for (let file of files)
    if (fs.statSync(path + "/" + file).isFile())
      notices += fs.readFileSync(path + "/" + file, "utf8") + "\n";
}
fs.writeFileSync("NOTICE.txt", notices);
