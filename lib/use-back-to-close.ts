"use client"

import { useEffect, useLayoutEffect, useRef } from "react"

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

  // Arriving on an entry left behind by a link followed from an open menu:
  // make it a plain entry again, so nothing waits on it.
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
