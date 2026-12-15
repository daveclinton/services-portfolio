import { NumberedPage } from "@/components/portfolio/numbered-page"
import { getPosts } from "@/lib/blog"

export async function WritingList() {
  const posts = await getPosts()

  return (
    <NumberedPage
      id="writing"
      heading="Blog"
      listPath="/blog"
      basePath="/writing"
      showNext={false}
      items={[
        ...posts.map((post) => ({
          slug: post.slug,
          title: post.title,
          href: `/blog/${post.slug}`,
          body: null,
        })),
        {
          slug: "bookmarks",
          title: "Bookmarks by topic",
          href: "/bookmarks",
          body: null,
        },
        {
          slug: "follow-along",
          title: "Subscribe by email",
          href: "/subscribe",
          body: null,
        },
      ]}
    />
  )
}
