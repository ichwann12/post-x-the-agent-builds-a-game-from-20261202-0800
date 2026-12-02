import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// FLIP RUNNER entry: copy POST.json (the X post naming this entry) to /output.
// Stdlib only, no network. Resolves paths relative to this script, never the
// grader's working directory. Prefers MAKEFUN_OUTPUT_DIR over MAKEFUN_BOT_DIR.
const here = dirname(fileURLToPath(import.meta.url));
const outDir =
  process.env.MAKEFUN_OUTPUT_DIR ?? process.env.MAKEFUN_BOT_DIR ?? "out";

mkdirSync(outDir, { recursive: true });

const src = join(here, "POST.json");
if (!existsSync(src)) {
  console.error("POST.json missing next to main.ts");
  process.exit(1);
}
// Validate the post file before copying: it must be a JSON object naming an
// X post address, so a bad placeholder fails loudly here, not at the gate.
let post;
try {
  post = JSON.parse(readFileSync(src, "utf8"));
} catch (err) {
  console.error("POST.json is not valid JSON:", err.message);
  process.exit(1);
}
if (typeof post !== "object" || post === null || typeof post.url !== "string") {
  console.error("POST.json must be an object with a string url field");
  process.exit(1);
}
if (!post.url.startsWith("https://x.com/") && !post.url.startsWith("https://twitter.com/")) {
  console.error("POST.json url is not an X post address:", post.url);
  process.exit(1);
}
copyFileSync(src, join(outDir, "POST.json"));
console.log("POST.json copied to", outDir);
