import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { compile } from "@mdx-js/mdx";
import matter from "gray-matter";
import remarkGfm from "remark-gfm";

const directory = "content/blog";
const files = (await readdir(directory)).filter((file) => file.endsWith(".mdx"));
const slugs = new Set(files.map((file) => file.slice(0, -4)));
const articles = await Promise.all(files.map(async (file) => ({
  slug: file.slice(0, -4),
  ...matter(await readFile(`${directory}/${file}`, "utf8")),
})));
const batch = articles.filter(({ data }) => data.date === "2026-12-14");
assert.equal(batch.length, 20, "Expected 20 new Malay articles");
assert.equal(batch.filter(({ data }) => data.category === "Project Ideas").length, 15);
assert.equal(batch.filter(({ data }) => data.category === "Build Guides").length, 5);

for (const { slug, data, content } of batch) {
  assert.equal(data.language, "ms-MY", slug);
  assert.ok(data.title?.trim() && data.excerpt?.trim() && data.coverAlt?.trim(), slug);
  assert.equal(articles.filter((article) => article.data.title === data.title).length, 1, slug);
  assert.ok(content.trim().split(/\s+/).length >= 480, `Short article: ${slug}`);
  assert.ok(/\]\(https:\/\//.test(content), `Missing source: ${slug}`);
  const links = [...content.matchAll(/\]\((\/(?!\/)[^\s)]+)\)/g)];
  assert.ok(new Set(links.map(([, link]) => link)).size >= 2, `Missing internal links: ${slug}`);
  for (const [, link] of links) {
    if (link.startsWith("/blog/")) {
      assert.ok(slugs.has(link.split(/[?#]/)[0].slice(6)), `Broken article link in ${slug}: ${link}`);
    }
  }
  await compile(content, { remarkPlugins: [remarkGfm] });
}

console.log("Verified 15 Malay IoT project titles and 5 practical guides, including metadata, MDX and internal article links.");
