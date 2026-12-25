import { writeFileSync, readdirSync } from "fs";
import { page } from "./parts.mjs";
const out = new URL("../", import.meta.url).pathname;
const only = process.argv[2];
for (const f of readdirSync(new URL("./pages/", import.meta.url).pathname).filter((f) => f.endsWith(".mjs"))) {
  const mod = await import("./pages/" + f);
  for (const p of mod.default) {
    if (only && !p.file.startsWith(only)) continue;
    writeFileSync(out + p.file, page(p));
    console.log(p.file);
  }
}
