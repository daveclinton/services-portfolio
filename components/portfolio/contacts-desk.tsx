"use client"

import { useEffect, useRef } from "react"
import { Search, Users } from "lucide-react"
import { AdminShell } from "@/components/portfolio/admin-shell"
import { TablePager } from "@/components/portfolio/table-pager"
import { SortHeader } from "@/components/portfolio/sort-header"
import { EMPTY_QUERY, compareText, nextSort, readPage, readSort, setDeskQuery, type DeskQuery, type SortDir } from "@/lib/desk-url"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { toastManager } from "@/components/ui/toast"
import { Skeleton } from "@/components/ui/skeleton"
import { studioContacts, type StudioContact } from "@/lib/newsletter-studio"
import { useStudioSession } from "@/lib/use-studio-session"

const PAGE_SIZE = 20
const labels: Record<StudioContact["status"], string> = { subscribed: "Subscribed", pending: "Awaiting confirmation", suppressed: "Unsubscribed" }
const SORT_KEYS = ["email", "status", "date"] as const
type SortKey = typeof SORT_KEYS[number]
const sortDefault = (key: SortKey): SortDir => key === "date" ? "desc" : "asc"
const dateOf = (contact: StudioContact) => contact.confirmed_at ?? contact.joined_at
const day = new Intl.DateTimeFormat("en-KE", { dateStyle: "medium", timeZone: "Africa/Nairobi" })

// Ghost's members list: search above one table of email, status and date.
// https://ghost.org/help/member-management/
export function ContactsDesk({ query = EMPTY_QUERY }: { query?: DeskQuery }) {
  const { router, session, signedOut, data, error, busy, retry, logout } = useStudioSession(studioContacts, "Couldn’t load contacts.")
  const contacts = data?.contacts ?? null
  const limit = data?.limit ?? 0
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => { if (error) toastManager.add({ id: "contacts-error", title: "Contacts action failed", description: error, type: "error", priority: "high", timeout: 0 }) }, [error])

  const search = query.get("q") ?? ""
  const needle = search.trim().toLowerCase()
  const sort = readSort(query, SORT_KEYS, "date", sortDefault)
  const page = readPage(query)
  const order = (a: StudioContact, b: StudioContact) => sort.key === "email" ? compareText(a.email, b.email) : sort.key === "status" ? compareText(labels[a.status], labels[b.status]) || compareText(a.email, b.email) : Date.parse(dateOf(a)) - Date.parse(dateOf(b))
  const rows = (contacts ?? []).filter((contact) => contact.email.includes(needle)).sort((a, b) => sort.dir === "asc" ? order(a, b) : order(b, a))
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const current = Math.min(page, pages - 1)
  const first = current * PAGE_SIZE
  const visible = rows.slice(first, first + PAGE_SIZE)
  const count = (status: StudioContact["status"]) => (contacts ?? []).filter((contact) => contact.status === status).length
  const loading = !error && (!session || signedOut || !contacts)

  return <AdminShell section="contacts" title="Contacts" session={session} loading={loading} busy={busy} editing onNavigate={async (href) => router.push(href)} onLogout={logout}>
    <article className="flex h-full min-h-0 min-w-0 flex-col gap-4" aria-busy={loading}>
      <h1 className="sr-only">Contacts</h1>
      {error ? <div className="flex items-center gap-3"><p role="alert" className="text-body text-destructive">{error}</p><Button variant="outline" size="sm" onClick={retry}>Retry</Button></div> : null}
      {!signedOut && !error ? <>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="glass-surface flex w-full max-w-sm items-center gap-2 rounded-lg border border-input px-2.5 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20">
            <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="sr-only">Search contacts by email</span>
            <input type="search" className="chat-input h-8 min-w-0 flex-1 bg-transparent text-caption text-foreground outline-none" placeholder="Search by email" value={search} disabled={!contacts} autoCapitalize="none" autoCorrect="off" spellCheck={false} onChange={(event) => setDeskQuery({ q: event.target.value, page: null })} />
          </label>
          <div className="grid text-caption text-muted-foreground tabular-nums"><p className={`col-start-1 row-start-1${contacts ? "" : " invisible"}`}>{count("subscribed")} subscribed · {count("pending")} awaiting confirmation · {count("suppressed")} unsubscribed</p>{!contacts ? <Skeleton className="col-start-1 row-start-1 h-full w-full" /> : null}</div>
        </div>
        {contacts && contacts.length >= limit ? <p className="text-caption text-muted-foreground">Showing the newest {limit} contacts.</p> : null}
        <div className="admin-table-frame">
          {!contacts ? <span role="status" className="sr-only">Loading contacts</span> : null}
            <div ref={scroller} className="admin-table-scroll" role="region" aria-label="All contacts" tabIndex={0}><table className="admin-table"><colgroup><col /><col className="w-48" /><col className="w-48 max-sm:hidden" /></colgroup><thead><tr>{SORT_KEYS.map((key) => <SortHeader key={key} label={{ email: "Email", status: "Status", date: "Date" }[key]} active={sort.key === key} dir={sort.dir} className={key === "date" ? "max-sm:hidden" : undefined} onSort={() => setDeskQuery(nextSort(sort, key, "date", sortDefault))} />)}</tr></thead><tbody>
              {!contacts ? Array.from({ length: 8 }, (_, row) => <tr key={row}><td><Skeleton className="h-5 w-full" /><Skeleton className="mt-1 h-4 w-24 sm:hidden" /></td><td><Skeleton className="h-5 w-full" /></td><td className="max-sm:hidden"><Skeleton className="h-5 w-24" /></td></tr>) : visible.map((contact) => <tr key={contact.email}><td className="font-medium break-all sm:min-w-48">{contact.email}<span className="block font-normal text-muted-foreground sm:hidden">{day.format(new Date(dateOf(contact)))}</span></td><td><Badge variant="secondary">{labels[contact.status]}</Badge></td><td className="whitespace-nowrap max-sm:hidden"><time dateTime={dateOf(contact)}>{day.format(new Date(dateOf(contact)))}</time></td></tr>)}
              {contacts && rows.length === 0 ? <tr><td colSpan={3}><div className="flex flex-col items-center gap-3 py-8 text-muted-foreground"><Users className="size-6" /><p>{needle ? "No contacts match that search" : "No contacts yet"}</p></div></td></tr> : null}
            </tbody></table></div>
            <TablePager first={first} shown={visible.length} total={rows.length} page={current} pages={pages} loading={!contacts} onPage={(next) => { setDeskQuery({ page: next > 0 ? String(next + 1) : null }); if (scroller.current) scroller.current.scrollTop = 0 }} />
        </div>
      </> : null}
    </article>
  </AdminShell>
}
