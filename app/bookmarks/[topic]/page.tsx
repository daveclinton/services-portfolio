import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { BookmarksList } from "@/components/portfolio/bookmarks-list"
import { bookmarks } from "@/lib/bookmarks"
import { plainText, sectionMetadata, summary } from "@/lib/section"

type Props = { params: Promise<{ topic: string }> }

const find = async ({ params }: Props) => {
  const { topic } = await params
  const index = bookmarks.findIndex((item) => item.slug === topic)
  if (index < 0) redirect("/bookmarks")
  return index
}

export function generateStaticParams() {
  return bookmarks.map((item) => ({ topic: item.slug }))
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const item = bookmarks[await find(props)]
  return sectionMetadata({ title: `Bookmarks: ${item.title}`, description: summary(plainText(item.body)), path: `/bookmarks/${item.slug}` })
}

export default async function BookmarkTopicPage(props: Props) {
  return <BookmarksList initial={await find(props)} />
}
