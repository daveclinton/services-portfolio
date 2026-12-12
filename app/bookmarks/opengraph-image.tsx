import { ogContentType, ogImageSize, renderOgImage } from "@/lib/og-image"
import { bookmarksTotal } from "@/lib/bookmarks"
import { site } from "@/lib/portfolio-data"

export const alt = `Twitter bookmarks of ${site.name}, summarised`
export const size = ogImageSize
export const contentType = ogContentType

export default function Image() {
  return renderOgImage({ title: `${bookmarksTotal.toLocaleString("en")} bookmarks I never read, summarised.`, tone: 5, note: "2021 to 2026", art: "letter", glyph: "B" })
}
