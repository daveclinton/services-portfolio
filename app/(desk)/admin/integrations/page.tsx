import type { Metadata } from "next"
import { IntegrationsDesk } from "@/components/portfolio/integrations-desk"

export const metadata: Metadata = { title: "Integrations · Admin", robots: { index: false, follow: false } }

export default function AdminIntegrationsPage() {
  return <IntegrationsDesk />
}
