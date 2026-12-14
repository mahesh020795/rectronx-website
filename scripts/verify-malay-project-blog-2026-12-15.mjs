import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { compile } from "@mdx-js/mdx";
import matter from "gray-matter";
import remarkGfm from "remark-gfm";

const slugs = [
  "iot-rekod-hasil-panel-solar-bayang",
  "iot-cerun-permukaan-meja-mpu6050",
  "iot-konduktiviti-air-model-bancuhan",
  "iot-arus-motor-dc-kesesakan-demo",
  "iot-kira-penggunaan-dispenser-sabun",
  "iot-pantau-ruang-laci-alatan-rfid",
  "iot-suhu-permukaan-tingkap-demo",
  "iot-ukur-masa-pengeringan-kain",
  "iot-uji-limpahan-longkang-model",
  "iot-ukur-masa-perjalanan-tali-sawat",
];
const directory = "content/blog";
const files = (await readdir(directory)).filter((file) => file.endsWith(".mdx"));
const posts = new Map(await Promise.all(files.map(async (file) => [
  file.slice(0, -4),
  matter(await readFile(`${directory}/${file}`, "utf8")),
])));

for (const slug of slugs) {
  const post = posts.get(slug);
  assert.ok(post, `Missing post: ${slug}`);
  const { data, content } = post;
  assert.equal(data.date, "2026-12-15", slug);
  assert.equal(data.language, "ms-MY", slug);
  assert.equal(data.category, "Project Ideas", slug);
  assert.ok(data.title?.trim() && data.excerpt?.trim() && data.coverAlt?.trim(), slug);
  assert.equal([...posts.values()].filter((p) => p.data.title === data.title).length, 1, slug);
  assert.ok(content.trim().split(/\s+/).length >= 480, `Short article: ${slug}`);
  assert.ok(/\]\(https:\/\//.test(content), `Missing primary source link: ${slug}`);
  const links = new Set([...content.matchAll(/\]\((\/(?!\/)[^\s)]+)\)/g)].map(([, link]) => link.split(/[?#]/)[0]));
  assert.ok(links.size >= 2, `Missing internal links: ${slug}`);
  for (const link of links) {
    if (link.startsWith("/blog/")) assert.ok(posts.has(link.slice(6)), `Broken article link in ${slug}: ${link}`);
  }
  await compile(content, { remarkPlugins: [remarkGfm] });
}

console.log(`Verified ${slugs.length} distinct Malay IoT project posts, metadata, internal blog links and MDX.`);
