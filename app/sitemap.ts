import type { MetadataRoute } from "next";
import { investigations } from "@/lib/investigations";
import { projects } from "@/lib/projects";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/projects/", "/investigations/", ...investigations.map((item) => item.href), "/open-source/", "/contact/", ...projects.map((project) => `/work/${project.slug}/`)];
  return paths.map((path) => ({ url: `https://abhayjuloori.github.io${path}` }));
}
