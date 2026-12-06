import assert from "node:assert/strict";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";

const source = "content/blog";
const destination = "public/images/blog/diagrams";
const write = process.argv.includes("--write");
const escape = (value) => value.replace(/[<>&"']/g, (char) => ({
  "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;",
})[char]);

function renderDiagram(title, alt, steps) {
  const blocks = steps.map((step, index) => {
    const x = 26 + index * 240;
    const accent = ["#60A5FA", "#5EEAD4", "#FBBF24"][index];
    return `<g transform="translate(${x} 149)">
      <rect width="188" height="117" rx="8" fill="#172B42" stroke="${accent}"/>
      <path d="M 0 15 V 8 Q 0 0 8 0 H 180 Q 188 0 188 8 V 15" fill="${accent}"/>
      <text x="16" y="47" font-size="19" fill="${accent}">0${index + 1}</text>
      <text x="94" y="84" text-anchor="middle" font-size="${step.length > 14 ? 18 : 22}" font-weight="bold" fill="#F8FAFC">${escape(step)}</text>
    </g>`;
  }).join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="360" viewBox="0 0 720 360" role="img" aria-labelledby="title desc">
  <title id="title">${escape(title)}</title>
  <desc id="desc">${escape(alt)}</desc>
  <defs>
    <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M 24 0 H 0 V 24" fill="none" stroke="#20334B"/></pattern>
  </defs>
  <rect width="720" height="360" fill="#0F1C2E"/>
  <rect width="720" height="360" fill="url(#grid)"/>
  <path d="M 0 4 H 720" stroke="#2B7FD4" stroke-width="8"/>
  <g font-family="Arial, sans-serif">
    <g transform="translate(27 28)" fill="none" stroke="#60A5FA" stroke-width="2">
      <rect x="4" y="4" width="22" height="22" rx="3"/>
      <path d="M 10 0 V 4 M 20 0 V 4 M 10 26 V 30 M 20 26 V 30 M 0 10 H 4 M 0 20 H 4 M 26 10 H 30 M 26 20 H 30 M 8 16 H 11 L 14 11 L 17 20 L 19 16 H 22"/>
    </g>
    <text x="68" y="50" font-size="20" font-weight="bold" fill="#F8FAFC">Rectronx Circuits</text>
    <text x="26" y="108" font-size="34" font-weight="bold" fill="#F8FAFC">${escape(title)}</text>
    <g stroke="#93C5FD" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M 222 207 H 254 M 245 199 L 254 207 L 245 215"/>
      <path d="M 462 207 H 494 M 485 199 L 494 207 L 485 215"/>
    </g>
    ${blocks}
    <path d="M 26 302 H 694" stroke="#3C536E"/>
    <text x="26" y="332" font-size="17" fill="#C1D4EA">Rajah konsep</text>
    <text x="694" y="332" text-anchor="end" font-size="17" fill="#C1D4EA">rectronx.com</text>
  </g>
</svg>
`;
}

const articles = new Set(readdirSync(source).filter((file) => file.endsWith(".mdx")));
const titles = new Set();
const diagrams = new Set();
let count = 0;
if (write) mkdirSync(destination, { recursive: true });

for (const file of articles) {
  const slug = file.replace(/\.mdx$/, "");
  const { data, content } = matter(readFileSync(join(source, file), "utf8"));
  if (!data.diagramAlt) continue;
  count += 1;
  assert.equal(data.language, "ms-MY", slug);
  assert.ok(data.title && data.excerpt && data.date && data.category, slug);
  assert.ok(!titles.has(data.title), `Duplicate title: ${data.title}`);
  titles.add(data.title);
  assert.ok(typeof data.diagramTitle === "string" && data.diagramTitle.trim() && data.diagramTitle.length <= 32, slug);
  assert.ok(typeof data.diagramAlt === "string" && data.diagramAlt.length >= 30, slug);
  assert.ok(Array.isArray(data.diagramSteps) && data.diagramSteps.length === 3, slug);
  assert.ok(data.diagramSteps.every((s) => typeof s === "string" && s.trim() && s.length <= 18), slug);
  assert.ok(new Set(data.diagramSteps).size === 3, slug);
  assert.ok(!diagrams.has(data.diagramSteps.join("|")), `Duplicate diagram: ${slug}`);
  diagrams.add(data.diagramSteps.join("|"));
  assert.ok(content.trim().split(/\s+/).length >= 420, `Short article: ${slug}`);
  assert.ok(/\]\(https:\/\//.test(content), `Missing external source: ${slug}`);
  assert.ok([...content.matchAll(/\]\(\/(?!\/)/g)].length >= 2, `Missing internal links: ${slug}`);
  for (const [, linked] of content.matchAll(/\]\(\/blog\/([a-z0-9-]+)/g)) {
    assert.ok(articles.has(`${linked}.mdx`), `Broken link in ${slug}: ${linked}`);
  }

  const path = join(destination, `${slug}.svg`);
  const svg = renderDiagram(data.diagramTitle, data.diagramAlt, data.diagramSteps);
  if (write) writeFileSync(path, svg);
  assert.ok(existsSync(path), `Missing diagram: ${path}`);
  assert.equal(readFileSync(path, "utf8").replace(/\r\n/g, "\n"), svg, `Outdated diagram: ${path}`);
}

assert.ok(count >= 20, `Expected at least 20 illustrated articles; found ${count}`);
console.log(`Verified ${count} Malay articles and unique Rectronx diagrams.`);
