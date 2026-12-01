import { Children, isValidElement, type ReactNode } from "react"
import Link from "next/link"
import { ArrowLeft, ArrowUp } from "lucide-react"
import { Signals, type SignalItem } from "@/components/portfolio/signals"

// The MDX plugin supplies one section per h2, with the original content intact.
// Reuse Home's native disclosures, numbering and next control on one page color.
export function ArticleSections({ id, children }: { id: string; children: ReactNode }) {
  const items: SignalItem[] = []
  for (const child of Children.toArray(children)) {
    if (!isValidElement<{ id: string; "data-section-title": string; children?: ReactNode }>(child)) continue
    items.push({
      slug: child.props.id,
      title: child.props["data-section-title"],
      // Elements made here reach the client component Signals as data, and
      // React's development build asks each of them, and the MDX nodes that
      // arrive as a plain array, for a key.
      body: <div key={child.props.id} className="blog-prose">{Children.toArray(child.props.children)}</div>,
    })
  }

  return (
    <Signals
      id={id}
      items={items}
      listPath=""
      basePath=""
      addressMode="hash"
      changeTone={false}
      advanceOnScroll
      // On a phone the links become arrows, leaving room for the section being
      // read; their words stay for screen readers and come back on wider screens.
      footer={<ul key="links">
        <li><Link href="/blog"><ArrowLeft className="signals-bar-icon" aria-hidden="true" /><span className="signals-bar-text">All writing</span></Link></li>
        <li><a href="#top"><ArrowUp className="signals-bar-icon" aria-hidden="true" /><span className="signals-bar-text">Back to top</span></a></li>
      </ul>}
    />
  )
}
