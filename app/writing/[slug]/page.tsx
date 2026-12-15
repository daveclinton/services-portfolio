import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getPosts } from "@/lib/blog"
import { sectionMetadata } from "@/lib/section"

// The last two items of the list, after the articles. Their canonical pages live elsewhere.
const BOOKMARKS = { slug: "bookmarks", title: "Five years of bookmarks, summarised", description: "Every Twitter bookmark I saved from 2021 to 2026, sorted by topic.", canonical: "/bookmarks" }
const FOLLOW = { slug: "follow-along", title: "Subscribe by email", description: "New articles by email.", canonical: "/subscribe" }
const EXTRAS = [BOOKMARKS, FOLLOW]

type Props = { params: Promise<{ slug: string }> }

// Older shared links go straight to their current destination.
const find = async ({ params }: Props) => {
  const { slug } = await params
  const extra = EXTRAS.find((item) => item.slug === slug)
  if (extra) return extra
  const post = (await getPosts()).find((item) => item.slug === slug)
  if (!post) redirect("/blog")
  return post
}

export async function generateStaticParams() {
  return [...(await getPosts()), ...EXTRAS].map((post) => ({ slug: post.slug }))
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const item = await find(props)
  return sectionMetadata({ title: item.title, description: item.description, path: `/writing/${item.slug}`, canonical: "canonical" in item ? item.canonical : `/blog/${item.slug}` })
}

export default async function WritingItemPage(props: Props) {
  const item = await find(props)
  redirect("canonical" in item ? item.canonical : `/blog/${item.slug}`)
}
