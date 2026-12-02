import { API_URL } from "./ai-client"

export type PaystackPayment = {
  status: string
  amount: number
  currency: string
  paidAt: string | null
  reference: string
}

// Paystack references are letters, digits and a few separators. Anything else
// never reaches the API URL. Mirrors paystackReferencePattern in
// backend/internal/studio/integrations.go.
const referencePattern = /^[A-Za-z0-9._=-]{1,100}$/

export function isPaystackReference(value: unknown): value is string {
  return typeof value === "string" && referencePattern.test(value)
}

// Asks the API, which holds the Paystack key the owner added under
// Integrations in the desk. The redirect alone proves nothing, so the page
// only says "received" when Paystack reports success. Returns null when
// Paystack isn't connected, the reference is unknown, or the API can't be reached.
export async function verifyPaystackPayment(reference: string): Promise<PaystackPayment | null> {
  if (!API_URL || !isPaystackReference(reference)) return null
  try {
    const response = await fetch(`${API_URL}/payments/paystack/${encodeURIComponent(reference)}`, { cache: "no-store", signal: AbortSignal.timeout(10_000) })
    if (!response.ok) return null
    const data = (await response.json()) as { status?: unknown; amount?: unknown; currency?: unknown; paid_at?: unknown; reference?: unknown }
    if (typeof data.status !== "string" || typeof data.amount !== "number" || typeof data.currency !== "string" || !/^[A-Z]{3}$/.test(data.currency)) return null
    return {
      status: data.status,
      amount: data.amount,
      currency: data.currency,
      paidAt: typeof data.paid_at === "string" ? data.paid_at : null,
      reference: typeof data.reference === "string" ? data.reference : reference,
    }
  } catch {
    return null
  }
}

// Paystack amounts are in the currency's subunit (cents for USD).
export function formatPaystackAmount(payment: Pick<PaystackPayment, "amount" | "currency">) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: payment.currency }).format(payment.amount / 100)
}
