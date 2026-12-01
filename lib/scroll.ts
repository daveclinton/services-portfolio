// Native scrolling, with the visible (keyboard-safe) viewport as its bounds.
// References: React Aria's mobile viewport work, MDN focus/scrollIntoView, and
// W3C Focus Not Obscured. No scrolling engine or timing-based keyboard guesses.
export type RevealOptions = { block?: "start" | "nearest"; animate?: boolean }

export function isTextEntry(element: Element | null): element is HTMLElement {
  return element instanceof HTMLElement && element.matches('textarea, [contenteditable="true"], input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="file"]):not([type="range"]):not([type="color"])')
}

export function updateViewportMetrics(element?: HTMLElement) {
  const root = document.documentElement
  const viewport = window.visualViewport
  // Pinch zoom belongs to the reader. Do not pan or resize around their zoom.
  if (viewport && viewport.scale > 1.01) {
    root.style.removeProperty("--visible-height")
    root.style.removeProperty("--visible-top")
    root.style.removeProperty("scroll-padding-top")
    root.style.removeProperty("scroll-padding-bottom")
    return null
  }
  const top = viewport?.offsetTop ?? 0
  const height = viewport?.height ?? window.innerHeight
  root.style.setProperty("--visible-height", `${height}px`)
  root.style.setProperty("--visible-top", `${top}px`)
  let start = top
  let end = top + height
  const modal = element?.closest("dialog[open]")
  if (!modal) {
    const header = document.querySelector<HTMLElement>(".site-nav") ?? document.querySelector<HTMLElement>(".admin-header")
    if (header) {
      const rect = header.getBoundingClientRect()
      const style = getComputedStyle(header)
      // A sticky header can be partly outside its containing block before we
      // scroll. Reserve its full pinned height, not just today's visible slice.
      const pinned = style.position === "sticky" ? top + Math.max(0, Number.parseFloat(style.top) || 0) + rect.height : rect.bottom
      if (rect.top <= start + rect.height && (rect.bottom > start || style.position === "sticky")) start = Math.max(start, rect.bottom, pinned)
    }
    const footer = document.querySelector<HTMLElement>(".signals-bar")
    if (footer && getComputedStyle(footer).visibility !== "hidden") {
      const rect = footer.getBoundingClientRect()
      if (rect.top < end && rect.bottom >= end) end = Math.min(end, rect.top)
    }
  }
  root.style.scrollPaddingTop = `${start}px`
  root.style.scrollPaddingBottom = `${Math.max(0, window.innerHeight - end)}px`
  return { top: start, bottom: end }
}

export function revealElement(element: HTMLElement | null, { block = "nearest", animate = true }: RevealOptions = {}) {
  if (!element?.isConnected || !element.getClientRects().length) return
  const bounds = updateViewportMetrics(element)
  if (!bounds) return
  // Document editors and their sticky toolbars manage their own scrolling.
  // Revealing the entire document on focus or click sends a long draft to its
  // beginning, even when the clicked text is already visible in its pane.
  if (element.closest("[data-native-scroll]")) return
  // Native scrollIntoView handles nested scrollers. Visibility includes their
  // clipping rectangles, so an input inside a dialog cannot look "visible"
  // merely because its document coordinates happen to be on screen.
  for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
    if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(parent).overflowY)) {
      const rect = parent.getBoundingClientRect()
      bounds.top = Math.max(bounds.top, rect.top + parent.clientTop)
      bounds.bottom = Math.min(bounds.bottom, rect.top + parent.clientTop + parent.clientHeight)
    }
  }
  let target = element
  const region = element.closest<HTMLElement>("[data-focus-region]")
  if (region && region.getBoundingClientRect().height <= bounds.bottom - bounds.top) target = region
  const rect = target.getBoundingClientRect()
  const style = getComputedStyle(target)
  const before = Number.parseFloat(style.scrollMarginTop) || 0
  const after = Number.parseFloat(style.scrollMarginBottom) || 0
  if (block === "nearest" && rect.top - before >= bounds.top && rect.bottom + after <= bounds.bottom) return
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  // For a title taller than the available space, its beginning has priority.
  const alignment = rect.height + before + after > bounds.bottom - bounds.top ? "start" : block
  target.scrollIntoView({ block: alignment, inline: "nearest", behavior: animate && !reduced ? "smooth" : "instant" })
}

let pendingFrame = 0
// Focus events and explicit focus requests share one frame, so they cannot
// start two competing scroll animations. The latest user intent wins.
export function scheduleReveal(element: HTMLElement | null, options?: RevealOptions) {
  cancelAnimationFrame(pendingFrame)
  const frame = requestAnimationFrame(() => {
    if (pendingFrame !== frame) return
    pendingFrame = 0
    revealElement(element, options)
  })
  pendingFrame = frame
  return () => { if (pendingFrame === frame) { cancelAnimationFrame(frame); pendingFrame = 0 } }
}

export function focusElement(element: HTMLElement | null) {
  if (!element) return
  // Keep this synchronous when called from a tap: iOS needs that gesture to
  // open the keyboard. Scrolling is a separate, coordinated operation.
  element.focus({ preventScroll: true })
  scheduleReveal(element)
}

// Wait for disclosure height transitions, rather than guessing their duration.
// Only layout transitions are awaited; decorative/infinite animations never
// block reading. A new pointer, wheel or keyboard action cancels the request.
// The numbered lists open through a height transition on ::details-content,
// which Chrome does not report from getAnimations(), so the scope's measured
// height must also stop changing. Without that, the scroll starts while the
// section is still 0px tall, and a section near the end of the page (Writing's
// "Follow along", the last role) has no room to scroll into and never moves.
export function revealAfterLayout(element: HTMLElement, scope: HTMLElement, valid: () => boolean) {
  let cancelled = false
  let frame = 0
  let cancelScroll: (() => void) | undefined
  const events = ["pointerdown", "wheel", "touchmove", "keydown"] as const
  const cancel = () => {
    cancelled = true
    cancelAnimationFrame(frame)
    cancelScroll?.()
    events.forEach((event) => document.removeEventListener(event, cancel, true))
    document.removeEventListener("scrollend", settled, true)
  }
  const settled = (event: Event) => {
    // Nested scrollend events only apply when that scroller contains the title.
    if (event.target !== document && !(event.target instanceof HTMLElement && event.target.contains(element))) return
    cancel()
    // Check the final geometry after native smooth scrolling and sticky layout
    // have settled. Correct clipping without starting another animation.
    if (element.isConnected && valid()) revealElement(element, { animate: false })
  }
  events.forEach((event) => document.addEventListener(event, cancel, { capture: true, passive: true }))
  // Resolves once the scope's height is the same for two frames in a row,
  // or after about a second, so a layout that never settles cannot hold it.
  const steady = () => new Promise<void>((resolve) => {
    if (typeof scope.getBoundingClientRect !== "function") { resolve(); return }
    let last = -1
    let same = 0
    let frames = 0
    const measure = () => {
      if (cancelled) { resolve(); return }
      const height = scope.getBoundingClientRect().height
      same = height === last ? same + 1 : 0
      last = height
      if (same >= 2 || ++frames > 60) { resolve(); return }
      frame = requestAnimationFrame(measure)
    }
    measure()
  })
  frame = requestAnimationFrame(() => {
    const transitions = (scope.getAnimations?.({ subtree: true }) ?? []).filter((animation) => "transitionProperty" in animation && ["height", "block-size"].includes(String(animation.transitionProperty)))
    void Promise.allSettled(transitions.map((animation) => animation.finished)).then(steady).then(() => {
      if (cancelled || !element.isConnected || !valid()) { cancel(); return }
      document.addEventListener("scrollend", settled, true)
      // Move focus with the reader (keyboard, the next control), but never
      // take it on arrival from a link: focus moved there shows a focus ring
      // around a title nobody selected.
      const active = document.activeElement
      if (active && active !== document.body) focusElement(element)
      cancelScroll = scheduleReveal(element, { block: "start" })
    })
  })
  return cancel
}

// Articles open their next section as the reader scrolls into it, the way a
// long read flows on without a click. The reader has finished the open
// section once its title has left the top of the visible area and the next
// title has risen into the upper third, where reading happens.
export const readingLine = (bounds: { top: number; bottom: number }) => bounds.top + (bounds.bottom - bounds.top) * 0.35

export function readerReachedNext(openTitle: Element, nextTitle: Element, bounds: { top: number; bottom: number }) {
  return openTitle.getBoundingClientRect().top < bounds.top && nextTitle.getBoundingClientRect().top <= readingLine(bounds)
}

// Near the end of an article the page runs out of scroll before the next
// title can reach the reading line, so reading on would never open it. Return
// the room to add below the sections: enough for the open title to leave the
// top and the next title to reach the line, and never less than the reader is
// using right now, so taking room away can never pull the page out from under
// them. With no section after the open one, only that second part remains.
// Titles are in document coordinates; bounds are the visible area.
export function roomToAdvance({ scrollY, viewportHeight, contentHeight, bounds, openTitleTop, nextTitleTop }: {
  scrollY: number
  viewportHeight: number
  /** The document's height without any added room. */
  contentHeight: number
  bounds: { top: number; bottom: number }
  openTitleTop: number | null
  nextTitleTop: number | null
}) {
  const inUse = Math.max(0, scrollY + viewportHeight - contentHeight)
  if (openTitleTop === null || nextTitleTop === null) return inUse
  const target = Math.max(nextTitleTop - readingLine(bounds), openTitleTop - bounds.top + 1)
  return Math.max(inUse, Math.ceil(target + viewportHeight - contentHeight))
}

// Native scroll anchoring would keep the reader's place while the section
// above folds away, but Safari does not apply it reliably (WebKit bug 298514)
// and the lists opt out of it. Follow the height the closing section loses,
// frame by frame through its transition, and scroll by exactly that much.
// Measuring the section rather than a title's position means a reader who
// keeps scrolling is never pulled back. The first correction runs straight
// after the change, so without a transition (reduced motion) no frame paints
// the jump. Stops once the height holds for two frames, or after about a second.
export function keepPlaceWhileCollapsing(collapsing: HTMLElement, change: () => void) {
  let last = collapsing.getBoundingClientRect().height
  let same = 0
  let frames = 0
  let frame = 0
  const step = () => {
    if (!collapsing.isConnected) return
    const height = collapsing.getBoundingClientRect().height
    const lost = last - height
    if (lost) window.scrollBy({ top: -lost, behavior: "instant" })
    same = height === last ? same + 1 : 0
    last = height
    if (same >= 2 || ++frames > 60) return
    frame = requestAnimationFrame(step)
  }
  change()
  step()
  return () => cancelAnimationFrame(frame)
}

// Reading mode, after Nielsen Norman Group's partially persistent header: the
// navigation steps aside once a reader has scrolled 24px down, and any scroll
// up past 8px brings it back, since that is how readers reach for it. It is
// also back near the top and at the end. A pause is not a cue, because
// readers pause to read. "travelled" is the distance moved in the current
// direction; "reading" is null when nothing should change.
export function readingMode({ y, delta, travelled, atEnd }: { y: number; delta: number; travelled: number; atEnd: boolean }) {
  if (y < 80 || atEnd) return { travelled: 0, reading: false }
  const moved = Math.sign(delta) !== Math.sign(travelled) ? delta : travelled + delta
  return { travelled: moved, reading: moved < -8 ? false : moved > 24 ? true : null }
}
