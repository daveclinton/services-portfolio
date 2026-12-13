"use client"

import Image, { type StaticImageData } from "next/image"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import idle from "@/public/avatar/idle.webp"
import blink from "@/public/avatar/blink.webp"
import wave from "@/public/avatar/wave.webp"
import wave1 from "@/public/avatar/wave1.webp"
import wave2 from "@/public/avatar/wave2.webp"
import listening from "@/public/avatar/listening.webp"
import thinking from "@/public/avatar/thinking.webp"
import thinkface from "@/public/avatar/thinkface.webp"

export type AvatarPose = "wave" | "idle" | "listening" | "thinking"

/*
 * David as a 3D character: a MakeHuman (MPFB) body in Blender, shaped after his
 * own avatar, with ARKit face controls for the expressions and a strand beard,
 * rendered in Cycles. Like Duolingo's characters it is one character with
 * states: an idle loop that blinks, and reactions the chat drives through `pose`.
 * The frames are stacked and only the current one is shown, so a change never
 * waits on the network.
 */
const FRAMES = { idle, blink, wave, wave1, wave2, listening, thinking } satisfies Record<string, StaticImageData>
type Frame = keyof typeof FRAMES

// The wave swings the hand out and back; the idle blinks every few seconds.
const WAVE: Frame[] = ["wave", "wave1", "wave", "wave2"]
const WAVE_STEP_MS = 170
const BLINK_EVERY_MS = 4200
const BLINK_MS = 130

function useReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])
  return reduced
}

function useFrame(pose: AvatarPose, reduced: boolean): Frame {
  const [step, setStep] = useState(0)
  const [blinking, setBlinking] = useState(false)

  useEffect(() => {
    if (pose !== "wave" || reduced) return
    const timer = window.setInterval(() => setStep((value) => value + 1), WAVE_STEP_MS)
    return () => window.clearInterval(timer)
  }, [pose, reduced])

  useEffect(() => {
    if (pose !== "idle" || reduced) return
    let close: number | undefined
    const timer = window.setInterval(() => {
      setBlinking(true)
      close = window.setTimeout(() => setBlinking(false), BLINK_MS)
    }, BLINK_EVERY_MS)
    return () => {
      window.clearInterval(timer)
      window.clearTimeout(close)
    }
  }, [pose, reduced])

  if (pose === "wave") return WAVE[step % WAVE.length]
  if (pose === "idle" && blinking) return "blink"
  return pose
}

export function DavidAvatar({ pose, className, priority = false }: { pose: AvatarPose; className?: string; priority?: boolean }) {
  const reduced = useReducedMotion()
  const current = useFrame(pose, reduced)

  return (
    <div aria-hidden="true" data-pose={pose} className={cn("avatar relative", className)}>
      {(Object.keys(FRAMES) as Frame[]).map((frame) => (
        <Image
          key={frame}
          src={FRAMES[frame]}
          alt=""
          priority={priority}
          // Already small, optimised WebP: served as is, without a trip
          // through the image optimizer on first visit.
          unoptimized
          className={cn("avatar-frame absolute inset-0 size-full object-contain", frame === current ? "opacity-100" : "opacity-0")}
        />
      ))}
    </div>
  )
}

/** The small face beside "Thinking" while an answer loads. */
export function ThinkingAvatar({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("avatar-think relative block overflow-hidden rounded-full", className)}>
      <Image src={thinkface} alt="" unoptimized className="size-full object-cover" />
    </span>
  )
}

/** The empty chat's greeting: waves on arrival, then looks down at the box while you type. */
export function WelcomeAvatar({ typing, className }: { typing: boolean; className?: string }) {
  const [waving, setWaving] = useState(true)
  useEffect(() => {
    const timer = window.setTimeout(() => setWaving(false), 2600)
    return () => window.clearTimeout(timer)
  }, [])
  return <DavidAvatar priority pose={typing ? "listening" : waving ? "wave" : "idle"} className={className} />
}
