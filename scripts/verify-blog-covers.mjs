import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import matter from "gray-matter";
import sharp from "sharp";

const blog = "content/blog";
const covers = "public/images/blog/covers";
const hashes = new Set();
const alts = new Set();

for (const filename of await readdir(blog)) {
  if (!filename.endsWith(".mdx")) continue;
  const { data } = matter(await readFile(join(blog, filename), "utf8"));
  if (!data.diagramAlt && !data.coverAlt) continue;
  assert.ok(typeof data.coverAlt === "string" && data.coverAlt.trim().length >= 24, filename);
  assert.ok(!alts.has(data.coverAlt), `Duplicate alt text: ${filename}`);
  alts.add(data.coverAlt);
  const image = await readFile(join(covers, filename.replace(/\.mdx$/, ".webp")));
  const { width, height, format } = await sharp(image).metadata();
  assert.deepEqual({ width, height, format }, { width: 1280, height: 720, format: "webp" }, filename);
  assert.ok(image.length < 300 * 1024, `Cover exceeds 300 KiB: ${filename}`);
  const hash = createHash("sha256").update(image).digest("hex");
  assert.ok(!hashes.has(hash), `Duplicate image: ${filename}`);
  hashes.add(hash);
}

assert.ok(hashes.size >= 25, `Only ${hashes.size} covers found`);
console.log(`Verified ${hashes.size} distinct WebP covers and descriptive alt texts.`);
