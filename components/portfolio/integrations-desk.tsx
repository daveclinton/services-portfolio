"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { AlertDialog } from "@base-ui/react/alert-dialog"
import { CreditCard, LoaderCircle } from "lucide-react"
import { AdminShell } from "@/components/portfolio/admin-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { toastManager } from "@/components/ui/toast"
import { STUDIO_SIGNIN_PATH, studioBootstrap, studioConnectPaystack, studioDisconnectPaystack, studioIntegrations, studioLogout, studioSignInHref, type StudioIntegration, type StudioSession } from "@/lib/newsletter-studio"

// Mirrors paystackKeyPattern in backend/internal/studio/integrations.go.
const KEY_PATTERN = /^sk_(live|test)_[A-Za-z0-9]{20,100}$/
const day = new Intl.DateTimeFormat("en-KE", { dateStyle: "medium", timeZone: "Africa/Nairobi" })

function keyProblem(key: string) {
  if (!key) return "Paste your secret key to continue."
  if (key.startsWith("pk_")) return "That’s your public key. Paste the secret key, which starts with sk_live_ or sk_test_."
  if (!KEY_PATTERN.test(key)) return "A Paystack secret key starts with sk_live_ or sk_test_."
  return ""
}

// Ghost's Settings, Integrations: one row per service with its status and a
// Connect or Configure action that opens its own screen.
// https://ghost.org/integrations/custom-integrations
// Connecting is a two step flow: paste the key, then review before saving.
export function IntegrationsDesk() {
  const router = useRouter()
  const [session, setSession] = useState<StudioSession | null>(null)
  const [paystack, setPaystack] = useState<StudioIntegration | null>(null)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [step, setStep] = useState<"list" | "key" | "review">("list")
  const [key, setKey] = useState("")
  const [problem, setProblem] = useState("")
  const [confirming, setConfirming] = useState(false)
  const keyInput = useRef<HTMLInputElement>(null)
  const reviewHeading = useRef<HTMLHeadingElement>(null)
  const listHeading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    let live = true
    studioBootstrap("posts").then(async (desk) => {
      if (!live) return
      setSession(desk.session)
      if (!desk.session.authenticated) { router.replace(studioSignInHref()); return }
      const integrations = await studioIntegrations()
      if (live) setPaystack(integrations.find((item) => item.provider === "paystack") ?? null)
    }).catch((failure) => { if (live) setError(failure instanceof Error ? failure.message : "Couldn’t load integrations.") })
    return () => { live = false }
  }, [attempt, router])

  useEffect(() => {
    if (step === "key") keyInput.current?.focus()
    else if (step === "review") reviewHeading.current?.focus()
  }, [step])

  const signedOut = session !== null && !session.authenticated
  const loading = !error && (!session || signedOut || !paystack)
  const close = () => { setKey(""); setProblem(""); setStep("list"); requestAnimationFrame(() => listHeading.current?.focus()) }
  const next = () => { const found = keyProblem(key.trim()); setProblem(found); if (!found) setStep("review") }
  const connect = async () => {
    if (!session) return
    setBusy(true); setProblem("")
    try {
      const saved = await studioConnectPaystack(session.csrf, key.trim())
      setPaystack(saved)
      toastManager.add({ title: "Paystack connected", description: `Your /paid page now confirms payments with your ${saved.mode} key.`, type: "success" })
      close()
    } catch (failure) {
      setProblem(failure instanceof Error ? failure.message : "Couldn’t connect Paystack.")
    } finally { setBusy(false) }
  }
  const disconnect = async () => {
    if (!session) return
    setBusy(true)
    try {
      setPaystack(await studioDisconnectPaystack(session.csrf))
      toastManager.add({ title: "Paystack disconnected", description: "Your /paid page shows a plain thank you until you connect again.", type: "success" })
    } catch (failure) {
      toastManager.add({ title: "Couldn’t disconnect Paystack", description: failure instanceof Error ? failure.message : "Please try again.", type: "error" })
    } finally { setBusy(false); setConfirming(false) }
  }
  const mode = KEY_PATTERN.exec(key.trim())?.[1]

  return <AdminShell section="integrations" title="Integrations" session={session} loading={loading} busy={busy} onNavigate={async (href) => router.push(href)} onLogout={() => {
    setBusy(true)
    studioLogout().then(() => { setPaystack(null); router.replace(STUDIO_SIGNIN_PATH) }).catch((failure) => { setError(failure instanceof Error ? failure.message : "Couldn’t sign out."); setBusy(false) })
  }}>
    <article className="flex min-w-0 flex-col gap-6" aria-busy={loading}>
      {error ? <div className="flex items-center gap-3"><p role="alert" className="text-body text-destructive">{error}</p><Button variant="outline" size="sm" onClick={() => { setError(""); setAttempt((value) => value + 1) }}>Retry</Button></div> : null}

      {step === "list" && !signedOut && !error ? <>
        <div className="flex flex-col gap-1">
          <h1 ref={listHeading} tabIndex={-1} className="text-title font-semibold outline-none">Integrations</h1>
          <p className="text-body text-muted-foreground">Keys you add here are checked, then stored encrypted. They’re never shown again.</p>
        </div>
        <ul className="flex flex-col">
          <li className="flex flex-wrap items-center gap-4 border-y border-border py-4">
            <CreditCard aria-hidden="true" className="size-6 shrink-0 text-primary" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className="flex flex-wrap items-center gap-2 text-body font-medium">Paystack {paystack ? <Badge variant={paystack.connected ? "default" : "secondary"}>{paystack.connected ? `Connected, ${paystack.mode}` : "Not connected"}</Badge> : <Skeleton className="h-5 w-24" />}</p>
              <p className="text-caption text-muted-foreground">Confirms client payments on your <a href="/paid" target="_blank" rel="noreferrer">/paid</a> page.{paystack?.connected && paystack.updated_at ? ` Key ending ${paystack.last4}, added ${day.format(new Date(paystack.updated_at))}.` : ""}</p>
            </div>
            {paystack ? <div className="flex gap-2">
              {paystack.connected ? <Button variant="ghost" disabled={busy} onClick={() => setConfirming(true)}>Disconnect</Button> : null}
              <Button variant={paystack.connected ? "outline" : "default"} disabled={busy} onClick={() => setStep("key")}>{paystack.connected ? "Replace key" : "Connect"}</Button>
            </div> : <Skeleton className="h-8 w-24" />}
          </li>
        </ul>
      </> : null}

      {step === "key" ? <form className="flex max-w-xl flex-col gap-4" noValidate onSubmit={(event) => { event.preventDefault(); next() }}>
        <p className="text-caption text-muted-foreground" role="status">1 of 2 · Secret key</p>
        <label htmlFor="paystack-key" className="text-name">Paste your Paystack secret key</label>
        <p className="text-body text-muted-foreground">In Paystack, open Settings, then API Keys &amp; Webhooks, and copy the secret key. Use the live key so real client payments are confirmed.</p>
        <Input ref={keyInput} id="paystack-key" type="password" className="h-12 font-mono text-title md:text-title" placeholder="sk_live_…" value={key} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-invalid={problem ? true : undefined} aria-describedby={problem ? "paystack-key-problem" : undefined} onChange={(event) => { setKey(event.target.value); setProblem("") }} />
        {problem ? <p id="paystack-key-problem" role="alert" className="text-caption text-destructive">{problem}</p> : null}
        <div className="flex gap-2">
          <Button type="button" variant="ghost" onClick={close}>Cancel</Button>
          <Button type="submit">Next</Button>
        </div>
        <p className="text-caption text-muted-foreground">Press Enter to continue.</p>
      </form> : null}

      {step === "review" ? <div className="flex max-w-xl flex-col gap-4">
        <p className="text-caption text-muted-foreground" role="status">2 of 2 · Review</p>
        <h1 ref={reviewHeading} tabIndex={-1} className="text-name outline-none">Connect Paystack?</h1>
        <dl className="flex flex-col gap-2 text-body">
          <div className="flex gap-2"><dt className="text-muted-foreground">Mode</dt><dd className="font-medium">{mode === "live" ? "Live" : "Test"}</dd></div>
          <div className="flex gap-2"><dt className="text-muted-foreground">Key ending</dt><dd className="font-mono font-medium">{key.trim().slice(-4)}</dd></div>
        </dl>
        {mode === "test" ? <p className="text-body">A test key only confirms test payments. Clients paying for real need the live key.</p> : null}
        {paystack?.connected ? <p className="text-body">This replaces the key ending {paystack.last4}.</p> : null}
        <p className="text-body text-muted-foreground">Paystack checks the key first. It’s then stored encrypted and never shown again.</p>
        {problem ? <p role="alert" className="text-caption text-destructive">{problem}</p> : null}
        <div className="flex gap-2">
          <Button type="button" variant="ghost" disabled={busy} onClick={() => { setProblem(""); setStep("key") }}>Back</Button>
          <Button type="button" disabled={busy} onClick={() => void connect()}>{busy ? <LoaderCircle className="motion-safe:animate-spin" /> : null}Connect Paystack</Button>
        </div>
      </div> : null}
    </article>

    <AlertDialog.Root open={confirming} onOpenChange={(open) => { if (!busy) setConfirming(open) }}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-40 bg-background/85" />
        <AlertDialog.Popup className="admin-dialog">
          <AlertDialog.Title className="text-title font-semibold">Disconnect Paystack?</AlertDialog.Title>
          <AlertDialog.Description className="text-body text-muted-foreground">The stored key is deleted. Your /paid page shows a plain thank you, without the amount, until you connect again.</AlertDialog.Description>
          <div className="flex justify-end gap-2">
            <AlertDialog.Close disabled={busy} render={<Button variant="ghost" />}>Cancel</AlertDialog.Close>
            <Button variant="destructive" disabled={busy} onClick={() => void disconnect()}>{busy ? <LoaderCircle className="motion-safe:animate-spin" /> : null}Disconnect</Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  </AdminShell>
}
