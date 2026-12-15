import { Children, cloneElement, isValidElement, type ReactNode } from "react"
import { cn } from "@/lib/utils"

type SectionProps = { id: string; className?: string; "data-section-title": string; "data-section-lead"?: boolean | string; children?: ReactNode }

// Ghost's continuous article: a lead, visible headings and uninterrupted text.
// Keep the original section anchors and optional content, without reader state.
export function ArticleSections({ id, children }: { id: string; children: ReactNode }) {
  const sections = Children.toArray(children)
  const anchors = new Set(sections.flatMap((child) => isValidElement<SectionProps>(child) ? [child.props.id] : []))

  return <div id={id} className="blog-prose">
    {sections.map((child, index) => {
      if (!isValidElement<SectionProps>(child) || !child.props["data-section-title"]) return child
      const legacyAnchor = String(index).padStart(2, "0")
      return cloneElement(child, { className: cn(child.props.className, "scroll-mt-24") },
        <h2 className={child.props["data-section-lead"] ? "sr-only" : undefined}>
          {/* Older numeric links remain native anchors; no JS is needed to open content. */}
          {!anchors.has(legacyAnchor) ? <span id={legacyAnchor} className="sr-only scroll-mt-24" aria-hidden="true" /> : null}
          {child.props["data-section-title"]}
        </h2>,
        Children.toArray(child.props.children),
      )
    })}
  </div>
}
