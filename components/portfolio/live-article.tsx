"use client"

import { forwardRef, useDeferredValue } from "react"
import { PublishedPostContent } from "@/components/portfolio/published-post-content"
import { formatPostDate } from "@/lib/blog-format"

type Props = { subject: string; markdown: string; description?: string; date?: string }
const wordsPerMinute = 230

// Reuse the public article's continuous reader. Colours stay the desk's.
export const LiveArticle = forwardRef<HTMLElement, Props>(function LiveArticle({ subject, markdown, description, date }, ref) {
  const liveSubject = useDeferredValue(subject)
  const liveMarkdown = useDeferredValue(markdown)
  const liveDescription = useDeferredValue(description ?? "")
  const minutes = Math.max(1, Math.round(liveMarkdown.split(/\s+/).filter(Boolean).length / wordsPerMinute))
  const day = date ?? new Date().toISOString().slice(0, 10)
  return <section ref={ref} className="admin-live-preview" aria-label="Live view" tabIndex={0}>
    <div className="page live-page">
      <article className="blog-post">
        <header className="blog-post-header">
          <h1>{liveSubject.trim() || "Untitled post"}</h1>
          {liveDescription.trim() ? <p className="post-description">{liveDescription}</p> : null}
          <p className="post-meta mt-4"><time dateTime={day}>{formatPostDate(day)}</time> · {minutes} min read</p>
        </header>
        {liveMarkdown.trim() ? <PublishedPostContent slug="live-article" markdown={liveMarkdown} />
          : <p className="signal-meta mt-8">Start writing to see the article here.</p>}
      </article>
    </div>
  </section>
})
