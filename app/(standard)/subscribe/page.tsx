import type { Metadata } from "next"
import { NewsletterSignup } from "@/components/portfolio/newsletter-signup"
import { newsletter } from "@/lib/portfolio-data"

export const metadata: Metadata = {
  title: "Newsletter",
  description: newsletter.description,
  alternates: { canonical: newsletter.href },
}

export default function SubscribePage() {
  return (
    <article className="flex flex-col gap-6 pb-16">
      <header className="page-header"><h1>Newsletter</h1><p>{newsletter.description}</p></header>
      <NewsletterSignup showHeading={false} startOpen />
    </article>
  )
}
