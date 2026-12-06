import { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/blog";
import { getAllComponents } from "@/lib/components";
import { componentCategories } from "@/data/components";
import { allCatalogProjects } from "@/data/projects";
import { getCatalogProjectSlug } from "@/lib/catalog";
import { getAllTopicHubs } from "@/lib/topics";
import { getAllServicePages } from "@/lib/services";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://rectronx.com";

  const staticPages: MetadataRoute.Sitemap = [
    { url: base, lastModified: new Date("2026-06-18"), changeFrequency: "weekly", priority: 1 },
    { url: `${base}/catalog`, lastModified: new Date("2026-07-15"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/components`, lastModified: new Date("2026-07-10"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/topics`, lastModified: new Date("2026-07-15"), changeFrequency: "weekly", priority: 0.86 },
    { url: `${base}/tools/esp32-pinout`, lastModified: new Date("2026-07-28"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/tools/fyp-project-planner`, lastModified: new Date("2026-10-20"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/services`, lastModified: new Date("2026-07-10"), changeFrequency: "weekly", priority: 0.88 },
    { url: `${base}/projects`, lastModified: new Date("2026-06-18"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/products`, lastModified: new Date("2026-06-18"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/blog`, lastModified: new Date("2026-07-15"), changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/about`, lastModified: new Date("2026-06-18"), changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/contact`, lastModified: new Date("2026-06-18"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/privacy`, lastModified: new Date("2026-10-05"), changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/terms`, lastModified: new Date("2026-10-05"), changeFrequency: "yearly", priority: 0.3 },
  ];

  const posts = getAllPosts();
  const blogPages: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${base}/blog/${post.slug}`,
    ...(post.diagram && { images: [`${base}${post.diagram.url}`] }),
    lastModified: new Date(post.date),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const componentPages: MetadataRoute.Sitemap = getAllComponents().map((component) => ({
    url: `${base}/components/${component.slug}`,
    lastModified: new Date(component.updatedAt),
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  const componentCategoryPages: MetadataRoute.Sitemap = componentCategories.map((category) => ({
    url: `${base}/components/${category.slug}`,
    lastModified: new Date("2026-08-16"),
    changeFrequency: "weekly",
    priority: 0.82,
  }));

  const catalogProjectPages: MetadataRoute.Sitemap = allCatalogProjects.map((project) => ({
    url: `${base}/catalog/${getCatalogProjectSlug(project)}`,
    lastModified: new Date("2026-07-15"),
    changeFrequency: "monthly",
    priority: 0.72,
  }));

  const topicPages: MetadataRoute.Sitemap = getAllTopicHubs().map((topic) => ({
    url: `${base}/topics/${topic.slug}`,
    lastModified: new Date("2026-07-15"),
    changeFrequency: "weekly",
    priority: 0.82,
  }));

  const servicePages: MetadataRoute.Sitemap = getAllServicePages().map((page) => ({
    url: `${base}/services/${page.slug}`,
    lastModified: new Date("2026-07-10"),
    changeFrequency: "monthly",
    priority: 0.78,
  }));

  return [
    ...staticPages,
    ...blogPages,
    ...componentCategoryPages,
    ...componentPages,
    ...catalogProjectPages,
    ...topicPages,
    ...servicePages,
  ];
}
