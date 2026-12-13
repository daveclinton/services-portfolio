"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { STUDIO_SIGNIN_PATH, studioBootstrap, studioLogout, studioSignInHref, type StudioSession } from "@/lib/newsletter-studio"

const messageOf = (failure: unknown, fallback: string) => failure instanceof Error ? failure.message : fallback

/**
 * The owner session for a desk screen that loads one resource: check the
 * session (from the shared desk cache), send a signed out owner to the sign in
 * page, then load the screen's data. Also gives retry and sign out.
 * Each desk is its own route, so a hook is enough; no provider is needed.
 */
export function useStudioSession<T>(load: () => Promise<T>, loadFailure: string) {
  const router = useRouter()
  const [session, setSession] = useState<StudioSession | null>(null)
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const loadRef = useRef(load)
  useLayoutEffect(() => {
    loadRef.current = load
  })

  useEffect(() => {
    let live = true
    studioBootstrap("posts").then(async (desk) => {
      if (!live) return
      setSession(desk.session)
      // Signing in has its own page, which brings the owner back here.
      if (!desk.session.authenticated) { router.replace(studioSignInHref()); return }
      const result = await loadRef.current()
      if (live) setData(result)
    }).catch((failure) => { if (live) setError(messageOf(failure, loadFailure)) })
    return () => { live = false }
  }, [attempt, router, loadFailure])

  const retry = useCallback(() => { setError(""); setAttempt((value) => value + 1) }, [])
  const logout = useCallback(() => {
    setBusy(true)
    studioLogout()
      .then(() => { setData(null); router.replace(STUDIO_SIGNIN_PATH) })
      .catch((failure) => { setError(messageOf(failure, "Couldn’t sign out.")); setBusy(false) })
  }, [router])

  const signedOut = session !== null && !session.authenticated
  return { router, session, signedOut, data, setData, error, setError, busy, setBusy, retry, logout }
}
