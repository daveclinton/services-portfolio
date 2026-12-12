import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { WritingList } from "@/components/portfolio/writing-list"
import { getPosts } from "@/lib/blog"
import { sectionMetadata } from "@/lib/section"

// The last two items of the list, after the articles. Their canonical pages live elsewhere.
const BOOKMARKS = { slug: "bookmarks", title: "Five years of bookmarks, summarised", description: "Every Twitter bookmark I saved from 2021 to 2026, sorted by topic.", canonical: "/bookmarks" }
const FOLLOW = { slug: "follow-along", title: "Follow along", description: "Follow new articles with the RSS feed.", canonical: "/blog" }
const EXTRAS = [BOOKMARKS, FOLLOW]

type Props = { params: Promise<{ slug: string }> }

// The Writing list opened on one article. Search engines keep the article itself.
const find = async ({ params }: Props) => {
  const { slug } = await params
  const posts = await getPosts()
  const index = posts.findIndex((post) => post.slug === slug)
  const extra = EXTRAS.findIndex((item) => item.slug === slug)
  if (extra >= 0) return { item: EXTRAS[extra], index: posts.length + extra }
  if (index < 0) redirect("/blog")
  return { item: posts[index], index }
}

export async function generateStaticParams() {
  return [...(await getPosts()), ...EXTRAS].map((post) => ({ slug: post.slug }))
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { item } = await find(props)
  return sectionMetadata({ title: item.title, description: item.description, path: `/writing/${item.slug}`, canonical: "canonical" in item ? item.canonical : `/blog/${item.slug}` })
}

export default async function WritingItemPage(props: Props) {
  const { index } = await find(props)
  return <WritingList initial={index} />
}
