"use client"

import { useEffect, useId, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { ChevronDown } from "lucide-react"
import { motion, useInView, useReducedMotion } from "motion/react"
import { Button } from "@/components/ui/button"
import { focusElement, revealAfterLayout, scheduleReveal } from "@/lib/scroll"
import { VIEW_EDIT_LIMIT, type AnswerView, type EvidenceSource, type ViewItem, type ViewState } from "@/lib/ai-client"

const statusLabels: Record<ViewItem["status"], string> = {
  demonstrated: "Demonstrated", related: "Related experience", not_established: "Not established",
  proposed: "Proposed", context: "Published context",
}

export function EvidenceDetails({ ids, view, open = false }: { ids: number[]; view: AnswerView; open?: boolean }) {
  const sources = view.evidence.filter((source) => ids.includes(source.id))
  if (!sources.length) return <p className="text-caption text-muted-foreground">No supporting excerpt attached. Confirm this point with David.</p>
  return (
    <>
    {view.kind === "text" ? <p className="mb-2 text-caption text-muted-foreground">These passages were retrieved for this question. They do not verify every statement in the answer.</p> : null}
    <details open={open} className="text-caption text-muted-foreground">
      <summary className="cursor-pointer py-2">{view.kind === "text" ? "Retrieved passages" : "Supporting material"} ({sources.length})</summary>
      <ul className="flex flex-col gap-4">
        {sources.map((source) => (
          <li key={source.id} className="min-w-0">
            <p className="font-medium text-foreground">{source.title}</p>
            {open && view.kind !== "text" ? <p className="mt-2">Referenced by: {[...view.items.filter((item) => item.source_ids.includes(source.id)).map((item) => item.title), ...view.connections.filter((edge) => edge.source_ids.includes(source.id)).map((edge) => edge.label)].join("; ")}</p> : null}
            <blockquote className="mt-2 border-l border-border pl-4 whitespace-pre-wrap break-words">{source.excerpt}</blockquote>
            {source.links.map((link) => <p key={link.url} className="mt-2"><a href={link.url} target="_blank" rel="noreferrer" className="underline underline-offset-4">{link.title}</a>{link.verified_at ? <span className="block">Evidence reviewed {link.verified_at}</span> : null}</p>)}
          </li>
        ))}
      </ul>
    </details>
    </>
  )
}

function ArchitectureDiagram({ view, selectedId, onSelect, disabled }: {
  view: AnswerView; selectedId?: string; onSelect: (id: string) => void; disabled: boolean
}) {
  const ref = useRef<SVGSVGElement>(null)
  const seen = useInView(ref, { once: true })
  const reduced = useReducedMotion()
  const height = Math.ceil(view.items.length / 2) * 96 + 32
  const position = (id: string) => {
    const index = view.items.findIndex((item) => item.id === id)
    return { x: index % 2 * 320 + 40, y: Math.floor(index / 2) * 96 + 24 }
  }
  return (
    <svg ref={ref} viewBox={`0 0 640 ${height}`} aria-hidden="true" className="block h-auto w-full">
      {view.connections.map((edge, index) => {
        const from = position(edge.from), to = position(edge.to)
        const highlighted = edge.from === selectedId || edge.to === selectedId
        return <motion.path key={`${edge.from}-${edge.to}-${index}`} d={`M${from.x + 120} ${from.y + 32} L${to.x + 120} ${to.y + 32}`} fill="none" stroke={highlighted ? "var(--primary)" : "var(--border)"} strokeWidth="2" initial={reduced ? false : { pathLength: 0 }} animate={{ pathLength: reduced || seen ? 1 : 0 }} transition={reduced ? { duration: 0 } : undefined} />
      })}
      {view.items.map((item) => {
        const { x, y } = position(item.id)
        return (
          <g key={item.id} transform={`translate(${x} ${y})`} className="cursor-pointer" onClick={() => { if (!disabled) onSelect(item.id) }}>
            <rect width="240" height="64" rx="8" fill="var(--card)" stroke={selectedId === item.id ? "var(--primary)" : "var(--border)"} strokeWidth="2" />
            <text x="120" y="36" textAnchor="middle" fill="var(--foreground)" className="text-caption">{item.title.length > 28 ? `${item.title.slice(0, 27)}…` : item.title}</text>
          </g>
        )
      })}
    </svg>
  )
}

// Rendered inline in the answer, as ChatGPT renders lists and tables in place
// rather than behind a preview card. One item is disclosed at a time (GOV.UK's
// disclosure guidance), so a long result stays short until the reader asks.
export function AiAnswerContent({ view, state = {}, onChange, disabled = false, onEditingChange }: {
  view: AnswerView; state?: ViewState; onChange: (state: ViewState) => void; disabled?: boolean
  onEditingChange?: (editing: boolean) => void
}) {
  const id = useId()
  const [openItemId, setOpenItemId] = useState<string | null>(() => state.selectedId ?? null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState("")
  const editRef = useRef<HTMLTextAreaElement>(null)
  const returnEditId = useRef<string | null>(null)
  const selectedRef = useRef<HTMLDivElement>(null)
  const selected = view.items.find((item) => item.id === state.selectedId)

  useEffect(() => {
    if (editingId) focusElement(editRef.current)
    else if (returnEditId.current) focusElement(document.getElementById(`${id}-edit-${returnEditId.current}`))
  }, [editingId, id])

  useEffect(() => {
    if (!openItemId) return
    const heading = document.getElementById(`${id}-heading-${openItemId}`)
    const list = heading?.closest("ol")
    if (heading && list) return revealAfterLayout(heading, list, () => heading.getAttribute("aria-expanded") === "true")
  }, [openItemId, id])

  useEffect(() => {
    if (view.kind === "architecture" && state.selectedId) return scheduleReveal(selectedRef.current)
  }, [view.kind, state.selectedId])

  function select(itemId: string) {
    onChange({ ...state, selectedId: state.selectedId === itemId ? undefined : itemId })
  }

  function finishEdit() {
    setEditingId(null)
    onEditingChange?.(false)
  }

  if (view.kind === "text") return null

  if (view.kind === "architecture") return (
    <div className="flex min-w-0 flex-col gap-4">
      <ArchitectureDiagram view={view} selectedId={state.selectedId} onSelect={select} disabled={disabled} />
      <div className="flex flex-wrap gap-2" aria-label="Inspect system nodes">{view.items.map((item) => <Button key={item.id} type="button" variant={state.selectedId === item.id ? "secondary" : "outline"} aria-label={`Inspect ${item.title}`} aria-pressed={state.selectedId === item.id} disabled={disabled} onClick={() => select(item.id)}>{item.title}</Button>)}</div>
      {selected ? <div ref={selectedRef} className="border-l border-border pl-4"><h3 className="text-body font-medium">{selected.title}</h3><p className="mt-2 text-body break-words">{selected.summary}</p><p className="mt-2 text-caption break-words text-muted-foreground">{selected.detail}</p><EvidenceDetails ids={selected.source_ids} view={view} /></div> : null}
      <details className="text-caption text-muted-foreground">
        <summary className="cursor-pointer py-2">Documented connections ({view.connections.length})</summary>
        <ul className="flex flex-col gap-2">{view.connections.map((edge, index) => (
          <li key={index}>
            <p>{view.items.find((item) => item.id === edge.from)?.title} to {view.items.find((item) => item.id === edge.to)?.title}: {edge.label}</p>
            <EvidenceDetails ids={edge.source_ids} view={view} />
          </li>
        ))}</ul>
      </details>
    </div>
  )

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {view.kind === "scope" || view.kind === "comparison" ? <p className="text-caption text-muted-foreground">{view.kind === "scope"
        ? "Draft scope. David must confirm the scope, price and dates. Tap a section to edit it."
        : "Each requirement with its evidence. This supports your review. It is not a hiring score."}</p> : null}
      <ol className="flex min-w-0 flex-col border-t border-border">
        {view.items.map((item) => (
          <li key={item.id} className="min-w-0 border-b border-border">
            <h3>
              <Button id={`${id}-heading-${item.id}`} type="button" variant="ghost" disabled={editingId !== null} aria-expanded={openItemId === item.id} aria-controls={`${id}-panel-${item.id}`} className="h-auto w-full justify-between gap-4 whitespace-normal py-2.5 text-left" onClick={() => setOpenItemId(openItemId === item.id ? null : item.id)}>
                <span className="min-w-0">
                  {item.period ? <span className="block text-caption text-muted-foreground">{item.period}</span> : null}
                  <span className="block text-body font-medium break-words">{item.title}</span>
                  {view.kind === "comparison" ? <span className="block text-caption text-muted-foreground">{statusLabels[item.status]}</span> : null}
                  {state.edits?.[item.id] !== undefined ? <span className="block text-caption text-muted-foreground">Edited by you</span> : null}
                </span>
                <ChevronDown aria-hidden="true" className={openItemId === item.id ? "shrink-0 rotate-180" : "shrink-0"} />
              </Button>
            </h3>
            <div id={`${id}-panel-${item.id}`} role="region" aria-labelledby={`${id}-heading-${item.id}`} hidden={openItemId !== item.id} className={openItemId === item.id ? "flex min-w-0 flex-col gap-2 p-2.5" : "hidden"}>
              {openItemId === item.id ? (
                <>
                  {editingId === item.id ? (
                    <form className="flex flex-col gap-2" onSubmit={(event) => {
                      event.preventDefault()
                      if (!editDraft.trim()) return
                      onChange({ ...state, edits: { ...state.edits, [item.id]: editDraft.trim() } })
                      finishEdit()
                    }}>
                      <label htmlFor={`${id}-edit`} className="sr-only">Edit {item.title}</label>
                      <textarea ref={editRef} id={`${id}-edit`} rows={4} value={editDraft} disabled={disabled} maxLength={VIEW_EDIT_LIMIT} onChange={(event) => setEditDraft(event.target.value)} aria-describedby={`${id}-edit-hint`} className="chat-input w-full resize-y rounded-lg border border-input bg-background p-2.5 text-base text-foreground outline-none focus-visible:border-ring" />
                      <p id={`${id}-edit-hint`} className="text-caption text-muted-foreground">Unsaved edit. Save or cancel before closing. {editDraft.length}/{VIEW_EDIT_LIMIT}</p>
                      <div className="flex gap-2"><Button type="submit" disabled={disabled || !editDraft.trim()}>Save edit</Button><Button type="button" variant="ghost" onClick={finishEdit}>Cancel edit</Button></div>
                    </form>
                  ) : (
                    <>
                      <p className="text-body whitespace-pre-wrap break-words">{state.edits?.[item.id] ?? item.summary}</p>
                      {item.detail ? <p className="text-caption break-words text-muted-foreground">{item.detail}</p> : null}
                      {view.kind === "scope" ? (
                        <Button id={`${id}-edit-${item.id}`} type="button" variant="ghost" className="self-start" disabled={disabled} onClick={() => {
                          returnEditId.current = item.id
                          setEditDraft(state.edits?.[item.id] ?? item.summary)
                          flushSync(() => { setEditingId(item.id); onEditingChange?.(true) })
                          focusElement(editRef.current)
                        }}>Edit section</Button>
                      ) : <Button type="button" variant={state.selectedId === item.id ? "secondary" : "ghost"} aria-pressed={state.selectedId === item.id} disabled={disabled} className="self-start" onClick={() => select(item.id)}>{state.selectedId === item.id ? "Picked for your next question" : "Ask about this"}</Button>}
                    </>
                  )}
                  {view.kind !== "scope" || item.source_ids.length ? <EvidenceDetails ids={item.source_ids} view={view} /> : null}
                </>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
      {view.kind === "scope" ? (
        <>
          <p className="text-caption text-muted-foreground">Saved edits stay in this tab and are included with your next question.</p>
          {Object.keys(state.edits ?? {}).length ? <Button type="button" variant="ghost" className="self-start" disabled={disabled || editingId !== null} onClick={() => onChange({ ...state, edits: {} })}>Restore AI draft</Button> : null}
        </>
      ) : null}
    </div>
  )
}

function hostOf(url: string) {
  try { return new URL(url).hostname.replace(/^www\./, "") } catch { return url }
}

/** Every passage the view's items and connections cite. */
export function viewSourceIds(view: AnswerView): number[] {
  return view.kind === "text" ? view.evidence.map((source) => source.id) : [...new Set([...view.items, ...view.connections].flatMap((item) => item.source_ids))]
}

export function viewSourceCount(view?: AnswerView): number {
  if (!view) return 0
  const ids = viewSourceIds(view)
  return view.evidence.filter((source) => ids.includes(source.id)).length
}

/** The structured part of an answer, shown in place. Plain answers have none. */
export function AiAnswerView({ view, state = {}, onChange, disabled = false }: {
  view: AnswerView; state?: ViewState; onChange: (state: ViewState) => void; disabled?: boolean
}) {
  if (view.kind === "text") return null
  return (
    <section aria-label={view.title || "Answer details"} className="w-full min-w-0 py-2">
      <AiAnswerContent view={view} state={state} onChange={onChange} disabled={disabled} />
    </section>
  )
}

/** What the Sources sheet lists: the view's cited passages, or plain links. */
export function AnswerSources({ view, links = [] }: { view?: AnswerView; links?: EvidenceSource[] }) {
  if (view && viewSourceCount(view)) {
    const ids = viewSourceIds(view)
    return (
      <>
        {view.kind === "text" ? <p className="mb-3 text-caption text-muted-foreground">Passages found for this question. They do not verify every statement in the answer.</p> : null}
        <ul className="flex flex-col gap-1">
          {view.evidence.filter((source) => ids.includes(source.id)).map((source) => {
            const usedBy = view.kind === "text" ? [] : [...view.items.filter((item) => item.source_ids.includes(source.id)).map((item) => item.title), ...view.connections.filter((edge) => edge.source_ids.includes(source.id)).map((edge) => edge.label)]
            return (
              <li key={source.id} className="min-w-0 rounded-xl px-3 py-3 hover:bg-(--chat-surface)/50">
                <p className="font-medium text-foreground">{source.title}</p>
                <p className="mt-1 line-clamp-3 text-caption break-words text-muted-foreground">{source.excerpt}</p>
                {usedBy.length ? <p className="mt-1 text-caption text-muted-foreground">Used for {usedBy.join(", ")}</p> : null}
                {source.links.map((link) => (
                  <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="mt-1 block truncate text-caption text-foreground/80 underline underline-offset-2 hover:text-foreground">{hostOf(link.url)}{link.verified_at ? ` · reviewed ${link.verified_at}` : ""}</a>
                ))}
              </li>
            )
          })}
        </ul>
      </>
    )
  }
  if (!links.length) return <p className="text-caption text-muted-foreground">No sources were attached to this answer.</p>
  return (
    <ul className="flex flex-col gap-1">
      {links.map((source) => (
        <li key={source.url}>
          <a href={source.url} target="_blank" rel="noreferrer" className="flex flex-col rounded-xl px-3 py-2.5 no-underline hover:bg-(--chat-surface)">
            <span className="text-foreground">{source.title}</span>
            <span className="truncate text-caption text-muted-foreground">{hostOf(source.url)}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
