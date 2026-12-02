import type { Metadata } from "next"
import Link from "next/link"
import { Check, Clock } from "lucide-react"
import { email as contactEmail } from "@/lib/portfolio-data"
import { formatPaystackAmount, isPaystackReference, verifyPaystackPayment } from "@/lib/paystack"

export const metadata: Metadata = { title: "Payment received", robots: { index: false, follow: false } }

// Where Paystack payment pages send clients after they pay. Paystack adds
// ?reference=… to the redirect; the page checks it with Paystack before
// confirming, and falls back to a plain thank you when it can't check.
export default async function PaidPage({ searchParams }: PageProps<"/paid">) {
  const query = await searchParams
  const reference = isPaystackReference(query.reference) ? query.reference : isPaystackReference(query.trxref) ? query.trxref : null
  const payment = reference ? await verifyPaystackPayment(reference) : null
  const confirmed = payment?.status === "success"
  const unpaid = payment !== null && !confirmed

  return (
    <article className="pb-16">
      <div aria-live="polite" className="flex flex-col gap-4 animate-in fade-in duration-150 motion-reduce:animate-none">
        {unpaid ? <Clock aria-hidden="true" className="size-6 text-primary" /> : <Check aria-hidden="true" className="size-6 text-primary" />}
        <h1 className="text-name">{unpaid ? "Payment not confirmed yet." : confirmed ? "Payment received." : "Thank you."}</h1>

        {confirmed ? (
          <>
            <p className="text-title">{formatPaystackAmount(payment)}</p>
            <p className="text-body">Thank you, it’s a pleasure working with you. I’ll confirm by email shortly.</p>
          </>
        ) : unpaid ? (
          <p className="text-body">Paystack hasn’t marked this payment as complete. If you were charged, <a href={contactEmail.href}>email me</a> with the reference below and I’ll sort it out.</p>
        ) : (
          <p className="text-body">Your payment went through Paystack. I’ll confirm by email once it lands.</p>
        )}

        {reference ? (
          <dl className="flex flex-col gap-1 text-caption text-muted-foreground">
            <div className="flex flex-wrap gap-2"><dt>Reference</dt><dd className="break-all font-mono">{reference}</dd></div>
            {confirmed && payment.paidAt ? (
              <div className="flex flex-wrap gap-2"><dt>Paid</dt><dd>{new Date(payment.paidAt).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "Africa/Nairobi" })}</dd></div>
            ) : null}
          </dl>
        ) : null}

        <p className="text-body"><a href={contactEmail.href}>Email me</a> about the next piece, or <Link href="/">see my other work</Link>.</p>
      </div>
    </article>
  )
}
