import type { Metadata } from "next"
import { redirect } from "next/navigation"
import Link from "next/link"
import { formatPostDate, getPostContent, getPosts } from "@/lib/blog"
import { SiteNav } from "@/components/portfolio/site-nav"
import { site } from "@/lib/portfolio-data"
import { NewsletterSignup } from "@/components/portfolio/newsletter-signup"

export async function generateStaticParams() {
  const posts = await getPosts()
  return posts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const post = (await getPosts()).find((candidate) => candidate.slug === slug)
  if (!post) redirect("/blog")

  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: `/blog/${slug}`,
      siteName: site.name,
      publishedTime: post.date,
      authors: [site.name],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
    },
  }
}

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params
  const posts = await getPosts()
  const index = posts.findIndex((candidate) => candidate.slug === slug)
  const post = posts[index]
  if (!post) redirect("/blog")
  const nextPost = posts[index + 1]
  const { default: Content } = await getPostContent(slug)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    url: `${site.url}/blog/${slug}`,
    image: `${site.url}/blog/${slug}/opengraph-image`,
    mainEntityOfPage: `${site.url}/blog/${slug}`,
    author: { "@type": "Person", "@id": `${site.url}/#person`, name: site.name, url: site.url },
  }

  return (
    <div className="page" id="top">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <SiteNav />

      <main id="content">
        <article className="blog-post">
          <header className="blog-post-header">
            <Link href="/blog" className="post-meta inline-flex min-h-11 items-center">Back to blog</Link>
            <h1>{post.title}</h1>
            {post.description ? <p className="post-description">{post.description}</p> : null}
            <p className="post-meta mt-4">
              <time dateTime={post.date}>{formatPostDate(post.date)}</time> ·{" "}
              {post.readingMinutes} min read
            </p>
          </header>

          <Content />

          <footer className="blog-post-footer flex flex-col gap-6">
            {nextPost ? (
              <nav aria-label="Read next" className="flex flex-col gap-2">
                <Link href={`/blog/${nextPost.slug}`} className="flex min-w-0 flex-col gap-2">
                  <span className="text-caption">Read next</span>
                  <span className="text-title">{nextPost.title}</span>
                </Link>
              </nav>
            ) : null}
            <NewsletterSignup />
            <Link href="/blog" className="inline-flex min-h-11 items-center self-start">Back to blog</Link>
          </footer>
        </article>
      </main>
    </div>
  )
}
