"use client"

import Image, { type StaticImageData } from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import type { ReactNode } from "react"
import { TONE_STORAGE_KEY, toneOf } from "@/lib/tone"
import { keepPlaceWhileCollapsing, readerReachedNext, readingLine, readingMode, revealAfterLayout, roomToAdvance, updateViewportMetrics } from "@/lib/scroll"
import portrait from "@/public/david.webp"

export type SignalItem = {
  /** Also the element id, so /#slug works as well as the item's own address. */
  slug: string
  title: string
  body: ReactNode
  /** A destination can open directly instead of adding a disclosure step. */
  href?: string
  /** Shown beside the open text. Defaults to the portrait. */
  image?: string | StaticImageData
}

const number = (index: number) => String(index).padStart(2, "0")

// 37signals.com's approach: a numbered list on one flat color, each item opens
// in place, and the dot moves to the next one. <details name> keeps one open and
// works without JavaScript. Home, Writing and Experience all use it.
//
// Every item has its own address (37signals.com/05 does the same), because the
// part of a URL after "#" never reaches the sites that draw link previews.
export function Signals({ id, items, listPath, basePath, initial, addressMode = "path", changeTone = true, showNext = true, advanceOnScroll = false, footer }: {
  id: string
  items: SignalItem[]
  /** The list's own page. */
  listPath: string
  /** What comes before an item's slug. Home's is empty. */
  basePath: string
  /** The item this page was opened on. */
  initial?: number
  /** Articles keep their canonical page and link to individual sections by hash. */
  /** "none": a preview inside another page; opening a section leaves the address alone. */
  addressMode?: "path" | "hash" | "none"
  /** Articles keep the same page color as readers move between sections. */
  changeTone?: boolean
  /** Embedded previews can omit the next-section control. */
  showNext?: boolean
  /** Articles open the next section once the reader scrolls past the open one. */
  advanceOnScroll?: boolean
  footer: ReactNode
}) {
  const [open, setOpen] = useState(initial ?? -1)
  const pathname = usePathname()
  const list = useRef<HTMLOListElement>(null)
  const bar = useRef<HTMLElement>(null)
  // URL-driven selection does not rewrite the address as an interaction would.
  const chosen = useRef(false)
  const cancelReveal = useRef<(() => void) | null>(null)
  // A section opened by scrolling keeps the reader where they are, so its
  // toggle must not run the click path's scroll to the title.
  const scrolledOpen = useRef(false)
  // The section a reader scrolled out of stays open until it is out of sight.
  // A click elsewhere closes it at once, as the disclosure group would.
  const closeFinished = useRef<(() => void) | null>(null)

  useEffect(() => () => cancelReveal.current?.(), [])

  // Reading on opens the next section in front of the reader, unfolding below
  // its title. Nothing on screen ever closes: the section just finished stays
  // open until it has scrolled out of sight above, then closes once scrolling
  // stops, with the page held still, so the reader never sees it go. Only a
  // downward scroll advances, so scrolling back up to reread never closes
  // anything, and a reader who closed every section is left alone.
  useEffect(() => {
    const ol = list.current
    if (!advanceOnScroll || !ol) return
    let lastY = window.scrollY
    let frame = 0
    let idle = 0
    let cancelHold: (() => void) | undefined
    let room = 0
    let finished: HTMLDetailsElement | null = null
    const close = () => {
      const done = finished
      if (!done) return
      finished = null
      closeFinished.current = null
      // Out of sight, so it closes without its transition and the page
      // scrolls by the height it gave up in the same frame.
      done.setAttribute("data-instant", "")
      cancelHold?.()
      cancelHold = keepPlaceWhileCollapsing(done, () => { done.open = false })
      done.setAttribute("name", id)
      // The page moved to hold the reader's place, not because they scrolled.
      lastY = window.scrollY
      requestAnimationFrame(() => done.removeAttribute("data-instant"))
    }
    const closeIfOutOfSight = () => {
      const bounds = updateViewportMetrics()
      if (finished && bounds && finished.getBoundingClientRect().bottom <= bounds.top) close()
    }
    // The last open section is the one being read; the one before it may be
    // waiting to close.
    const sections = () => {
      const entries = list.current?.querySelectorAll<HTMLDetailsElement>(":scope > li > details")
      if (!entries) return null
      let index = -1
      entries.forEach((entry, at) => { if (entry.open) index = at })
      const current = entries[index]
      const next = entries[index + 1]
      return { current, next, openTitle: current?.querySelector("summary"), nextTitle: next?.querySelector("summary") }
    }
    // Keep enough page below the sections for the next one to open by
    // scrolling, so the scrollbar never ends while there is more to read.
    const fit = () => {
      const bounds = updateViewportMetrics()
      const found = sections()
      if (!bounds || !found) return
      const docTop = (title?: Element | null) => title ? title.getBoundingClientRect().top + window.scrollY : null
      const wanted = roomToAdvance({
        scrollY: window.scrollY,
        viewportHeight: window.innerHeight,
        contentHeight: document.documentElement.scrollHeight - room,
        bounds,
        openTitleTop: docTop(found.openTitle),
        nextTitleTop: docTop(found.nextTitle),
      })
      if (Math.abs(wanted - room) < 1) return
      room = wanted
      ol.style.paddingBottom = room ? `${room}px` : ""
    }
    // How far through the article the reader is, counted in sections so it
    // never runs backwards when a finished section folds away. Drawn as the
    // ring around the next dot.
    const progress = () => {
      const entries = list.current?.querySelectorAll<HTMLDetailsElement>(":scope > li > details")
      const bounds = updateViewportMetrics()
      if (!entries?.length || !bounds) return
      let index = -1
      entries.forEach((entry, at) => { if (entry.open) index = at })
      let done = 0
      if (index >= 0) {
        const rect = entries[index].getBoundingClientRect()
        const through = rect.height ? (readingLine(bounds) - rect.top) / rect.height : 0
        done = (index + Math.min(1, Math.max(0, through))) / entries.length
      }
      bar.current?.style.setProperty("--progress", done.toFixed(4))
    }
    // Reading mode: the site navigation steps aside while the reader scrolls
    // down and returns on any scroll up (readingMode in lib/scroll).
    let travelled = 0
    const reading = (delta: number) => {
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      const next = readingMode({ y: window.scrollY, delta, travelled, atEnd })
      travelled = next.travelled
      if (next.reading === true) document.documentElement.setAttribute("data-reading", "")
      else if (next.reading === false) document.documentElement.removeAttribute("data-reading")
    }
    const check = () => {
      frame = 0
      fit()
      progress()
      reading(window.scrollY - lastY)
      // Wait for scrolling to stop: changing the scroll position mid gesture
      // can interrupt a phone's momentum or a smooth wheel scroll.
      clearTimeout(idle)
      if (finished) idle = window.setTimeout(closeIfOutOfSight, 160)
      const down = window.scrollY > lastY
      lastY = window.scrollY
      if (!down) return
      const found = sections()
      if (!found) return
      const { current, next, openTitle, nextTitle } = found
      if (!openTitle || !nextTitle) return
      const bounds = updateViewportMetrics()
      if (!bounds || !readerReachedNext(openTitle, nextTitle, bounds)) return
      cancelReveal.current?.()
      close()
      // Outside the disclosure group, opening the next section leaves this
      // one open. It rejoins the group when it closes.
      current.removeAttribute("name")
      finished = current
      closeFinished.current = close
      chosen.current = true
      scrolledOpen.current = true
      next.open = true
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(check) }
    // Sections opening, closing and reflowing change the room needed.
    const resized = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => { fit(); progress() })
    resized?.observe(ol)
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    progress()
    return () => {
      resized?.disconnect()
      document.documentElement.removeAttribute("data-reading")
      clearTimeout(idle)
      finished?.setAttribute("name", id)
      closeFinished.current = null
      ol.style.paddingBottom = ""
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      cancelAnimationFrame(frame)
      cancelHold?.()
    }
  }, [advanceOnScroll, id])

  // Next can retain this component when navigation returns to a list URL.
  // Closing on that transition also covers state kept in the router cache.
  useEffect(() => {
    if (addressMode !== "path" || pathname !== listPath || window.location.hash) return
    chosen.current = false
    list.current?.querySelectorAll<HTMLDetailsElement>(":scope > li > details").forEach((entry) => { entry.open = false })
  }, [pathname, listPath, addressMode])

  function show(index: number, choose = true) {
    const entries = list.current?.querySelectorAll<HTMLDetailsElement>(":scope > li > details")
    const details = entries?.[index]
    if (!details) return
    if (choose) chosen.current = true
    entries?.forEach((entry) => { if (entry !== details) entry.open = false })
    details.open = true
  }

  // Bring an open item's title into view once its height has settled.
  function reveal(details: HTMLDetailsElement) {
    const summary = details.querySelector("summary")
    cancelReveal.current?.()
    if (summary && list.current) cancelReveal.current = revealAfterLayout(summary, list.current, () => details.open)
  }

  function remember(index: number) {
    if (!changeTone) return
    document.documentElement.setAttribute("data-tone", toneOf(index))
    try {
      localStorage.setItem(TONE_STORAGE_KEY, String(index))
    } catch {}
  }

  // Put the open item in the address bar, ready to share. Some phones share the
  // canonical link instead, so it has to match.
  function address(index: number | null) {
    if (addressMode === "none") return
    if (addressMode === "hash") {
      const url = new URL(window.location.href)
      url.hash = index === null ? "" : items[index].slug
      window.history.replaceState(null, "", url.pathname + url.search + url.hash)
      return
    }
    const path = index === null ? listPath : `${basePath}/${items[index].slug}`
    window.history.replaceState(null, "", path + window.location.search)
    const canonical = document.querySelector<HTMLLinkElement>("link[rel=canonical]")
    if (canonical) canonical.href = new URL(path, canonical.href).href
  }

  useEffect(() => {
    const fromHash = () => {
      chosen.current = false
      let hash = window.location.hash.slice(1)
      try { hash = decodeURIComponent(hash) } catch {}
      // Two digits are the older links, from before items had names.
      const index = /^\d{2}$/.test(hash) ? Number(hash) : items.findIndex((item) => item.slug === hash)
      if (index >= 0 && index < items.length) {
        remember(index)
        // An item that is already open fires no toggle, so reveal it directly.
        const details = list.current?.querySelectorAll<HTMLDetailsElement>(":scope > li > details")[index]
        if (details?.open) reveal(details)
        else show(index, false)
      } else {
        list.current?.querySelectorAll<HTMLDetailsElement>(":scope > li > details").forEach((entry) => { entry.open = false })
      }
    }
    if (addressMode === "none") return
    if (window.location.hash) fromHash()
    else if (initial !== undefined) {
      remember(initial)
      show(initial, false)
      // The server renders this item open, so its toggle event fires before
      // React is listening. Without this, /writing/follow-along and every other
      // item address opens the item but leaves the page at the top.
      const details = list.current?.querySelectorAll<HTMLDetailsElement>(":scope > li > details")[initial]
      if (details?.open) reveal(details)
    }
    window.addEventListener("hashchange", fromHash)
    return () => window.removeEventListener("hashchange", fromHash)
  // Runs once for each page. The lists do not change while they are on screen.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, initial])

  const next = items[(open + 1) % items.length]

  return (
    <div className="signals">
      <ol ref={list}>
        {items.map((item, index) => (
          <li key={item.slug} id={item.slug}>
            {item.href ? <Link href={item.href}>
              <span className="signal-number">{number(index)}.</span> <h2>{item.title}</h2>
            </Link> : <details
              name={id}
              // Only the first render sets this. After that the page owns
              // which sections are open, so a section waiting to close out of
              // sight is not closed early by a re-render.
              open={index === (initial ?? -1)}
              onToggle={(event) => {
                if (event.target !== event.currentTarget) return
                const details = event.currentTarget
                if (!details.open) {
                  if (!list.current?.querySelector(":scope > li > details[open]")) {
                    setOpen(-1)
                    if (chosen.current) address(null)
                  }
                  return
                }
                setOpen(index)
                if (scrolledOpen.current) scrolledOpen.current = false
                else {
                  closeFinished.current?.()
                  reveal(details)
                }
                if (!chosen.current) return
                remember(index)
                address(index)
              }}
            >
              <summary onClick={() => { chosen.current = true }}>
                <span className="signal-number">{number(index)}.</span> <h2>{item.title}</h2>
              </summary>
              <div className="signal-body">
                {/* Decorative: the page already names the person or company. */}
                <Image src={item.image ?? portrait} alt="" width={40} height={40} className="signal-avatar" />
                {item.body}
              </div>
            </details>}
          </li>
        ))}
      </ol>
      {showNext || footer ? <footer ref={bar} className="signals-bar" data-progress={advanceOnScroll ? "" : undefined}>
        {footer}
        {/* Always names the section being read, as Wikipedia's sticky header
            does, so a section opened by scrolling never arrives unannounced. */}
        {advanceOnScroll && open >= 0 ? <p className="signals-current" aria-live="polite">
          <span key={open} className="signals-current-label">
            <span className="sr-only">Now reading </span>
            <span className="signal-number">{number(open)}</span>
            <span className="signals-current-title">{items[open].title}</span>
          </span>
        </p> : null}
        {showNext ? <button type="button" className="signals-dot" onClick={() => show((open + 1) % items.length)}>
          <span className="sr-only">Next: {next.title}</span>
        </button> : null}
      </footer> : null}
    </div>
  )
}
