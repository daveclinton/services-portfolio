import { NumberedPage } from "@/components/portfolio/numbered-page"
import { bookmarks } from "@/lib/bookmarks"

export function BookmarksList({ initial }: { initial?: number }) {
  return (
    <NumberedPage
      id="bookmarks"
      heading="Five years of Twitter bookmarks, summarised"
      listPath="/bookmarks"
      basePath="/bookmarks"
      initial={initial}
      items={bookmarks}
    />
  )
}
