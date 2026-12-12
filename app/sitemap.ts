import type { MetadataRoute } from "next"
import { getPosts } from "@/lib/blog"
import { bookmarks } from "@/lib/bookmarks"
import { backgroundItems, site } from "@/lib/portfolio-data"
import { signals } from "@/lib/signals"

export const revalidate = 30

function absoluteUrl(path: string) {
  return path === "/" ? site.url : `${site.url}${path}`
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts()
  const latestPost = posts[0]?.date

  return [
    { url: absoluteUrl("/"), lastModified: latestPost },
    { url: absoluteUrl("/blog"), lastModified: latestPost },
    { url: absoluteUrl("/experience") },
    { url: absoluteUrl("/bookmarks") },
    { url: absoluteUrl("/ask-ai") },
    { url: absoluteUrl("/privacy") },
    { url: absoluteUrl("/subscribe") },
    ...signals.map((item) => ({ url: absoluteUrl(`/${item.slug}`) })),
    ...backgroundItems.map((role) => ({ url: absoluteUrl(`/experience/${role.slug}`) })),
    ...bookmarks.map((item) => ({ url: absoluteUrl(`/bookmarks/${item.slug}`) })),
    ...posts.map((post) => ({
      url: absoluteUrl(`/blog/${post.slug}`),
      lastModified: post.date,
    })),
  ]
}
