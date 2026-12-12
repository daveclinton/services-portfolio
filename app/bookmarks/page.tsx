import type { Metadata } from "next"
import { BookmarksList } from "@/components/portfolio/bookmarks-list"
import { bookmarksTotal } from "@/lib/bookmarks"
import { sectionMetadata } from "@/lib/section"

export const metadata: Metadata = sectionMetadata({
  title: "Bookmarks",
  description: `Every one of my ${bookmarksTotal.toLocaleString("en")} Twitter bookmarks from 2021 to 2026, sorted by topic, with the ones still worth reading.`,
  path: "/bookmarks",
})

export default function BookmarksPage() {
  return <BookmarksList />
}
