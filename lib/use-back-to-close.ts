"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, type MouseEvent } from "react"
import { useRouter } from "next/navigation"

const MARKER = "backToClose"

/**
 * While `open` is true, the phone's Back button closes the overlay instead of
 * leaving the page, as in the ChatGPT app. Opening adds one history entry for
 * the current address; closing any other way removes it again.
 *
 * Use one call per page for all of its overlays (pass `a || b || c`), so that
 * handing over from one sheet to another never adds or removes an entry.
 * Next copies its own state into entries made with pushState, and Back to the
 * same address only restores the page: node_modules/next/dist/client/components/app-router.js
 */
export function useBackToClose(open: boolean, close: () => void) {
  const closeRef = useRef(close)
  useLayoutEffect(() => {
    closeRef.current = close
  })

  // Arriving on an entry left behind by an overlay that never closed (a reload,
  // or a link that did not use useOverlayLink): make it a plain entry again.
  useEffect(() => {
    const state = window.history.state as Record<string, unknown> | null
    if (state && MARKER in state) {
      const rest = { ...state }
      delete rest[MARKER]
      window.history.replaceState(rest, "")
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const id = crypto.randomUUID()
    window.history.pushState({ [MARKER]: id }, "")
    let popped = false
    const onPopState = () => {
      popped = true
      closeRef.current()
    }
    window.addEventListener("popstate", onPopState)
    return () => {
      window.removeEventListener("popstate", onPopState)
      const state = window.history.state as Record<string, unknown> | null
      // Still on our entry, so it closed some other way: take the entry back out.
      if (!popped && state?.[MARKER] === id) window.history.back()
    }
  }, [open])
}

/**
 * For links inside an overlay that useBackToClose keeps open. Following one
 * replaces the overlay's own history entry instead of adding another, so one
 * Back press from the new page returns to the page the overlay opened on.
 * Call it before closing the overlay.
 */
export function useOverlayLink() {
  const router = useRouter()
  return useCallback(
    (event: MouseEvent<HTMLAnchorElement>, href: string) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const state = window.history.state as Record<string, unknown> | null
      if (!state || !(MARKER in state)) return
      event.preventDefault()
      // Same address: closing alone takes the entry back out.
      if (new URL(href, window.location.href).href === window.location.href) return
      // Unmark first, so the closing overlay does not step back over it.
      const rest = { ...state }
      delete rest[MARKER]
      window.history.replaceState(rest, "")
      router.replace(href)
    },
    [router],
  )
}
