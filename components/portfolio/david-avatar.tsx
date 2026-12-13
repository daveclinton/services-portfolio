"use client"

import { useEffect, useId, useState } from "react"
import { cn } from "@/lib/utils"

export type AvatarPose = "wave" | "idle" | "listening" | "thinking"

const SKIN_LIGHT = "#5a3a2c"
const SKIN = "#352119"
const SKIN_SHADE = "#1f130e"
const BEARD = "#120c0a"
const SHIRT = "#f4f3f0"
const SHIRT_SHADE = "#d3d1cc"
const BUTTON = "#2b2b2b"
const MOUTH = "#2a0f0d"
const TEETH = "#fbf8f4"

/**
 * An illustrated David, drawn after his own cartoon avatar: clean shaven head,
 * thick arched brows, a short full beard, a wide grin and a white shirt.
 * Like Duolingo's characters it is one rig with states: an idle loop that
 * blinks, and reactions the chat drives through `pose`. Motion lives in
 * globals.css under .avatar and stops for reduced motion.
 */
export function DavidAvatar({ pose, className }: { pose: AvatarPose; className?: string }) {
  const id = useId()
  const skin = `${id}-skin`
  const shine = `${id}-shine`
  const shirt = `${id}-shirt`

  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" data-pose={pose} className={cn("avatar", className)}>
      <defs>
        <radialGradient id={skin} cx="0.4" cy="0.32" r="0.75">
          <stop offset="0" stopColor={SKIN_LIGHT} />
          <stop offset="0.6" stopColor={SKIN} />
          <stop offset="1" stopColor={SKIN_SHADE} />
        </radialGradient>
        <radialGradient id={shine} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={shirt} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={SHIRT} />
          <stop offset="1" stopColor={SHIRT_SHADE} />
        </linearGradient>
      </defs>

      <g className="avatar-body">
        {/* White short sleeve shirt with an open collar, pleats and buttons */}
        <path d="M18 200 C22 170 56 154 100 154 C144 154 178 170 182 200 Z" fill={`url(#${shirt})`} />
        <path d="M84 132 h32 v24 l-16 14 l-16 -14 Z" fill={SKIN_SHADE} />
        <path d="M100 170 L80 152 L70 166 L92 184 Z" fill={SHIRT} stroke={SHIRT_SHADE} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M100 170 L120 152 L130 166 L108 184 Z" fill={SHIRT} stroke={SHIRT_SHADE} strokeWidth="1.5" strokeLinejoin="round" />
        <g stroke={SHIRT_SHADE} strokeWidth="1.5" strokeLinecap="round">
          <path d="M62 176 V200" />
          <path d="M138 176 V200" />
          <path d="M100 178 V200" />
        </g>
        <g fill={BUTTON}>
          <circle cx="103" cy="186" r="2.2" />
          <circle cx="58" cy="170" r="2" />
          <circle cx="142" cy="170" r="2" />
        </g>

        <g className="avatar-head">
          {/* Ears, then the head: round and clean shaven, with a shine on top */}
          <ellipse cx="49" cy="98" rx="8" ry="12" fill={SKIN} />
          <ellipse cx="151" cy="98" rx="8" ry="12" fill={SKIN} />
          <path d="M100 26 C132 26 152 50 151 88 C150 124 132 150 100 152 C68 150 50 124 49 88 C48 50 68 26 100 26 Z" fill={`url(#${skin})`} />
          <ellipse cx="90" cy="42" rx="26" ry="11" fill={`url(#${shine})`} />

          {/* Short full beard along the jaw, joined to the mustache */}
          <path
            d="M51 96 C52 128 72 152 100 154 C128 152 148 128 149 96 C146 108 140 116 132 120 C124 126 114 129 100 129 C86 129 76 126 68 120 C60 116 54 108 51 96 Z"
            fill={BEARD}
            opacity="0.62"
          />
          <path d="M82 118 Q100 108 118 118 Q118 123 112 122 Q100 118 88 122 Q82 123 82 118 Z" fill={BEARD} opacity="0.9" />

          {/* Thick arched brows */}
          <g className="avatar-brows" fill={BEARD}>
            <path d="M64 78 Q76 64 92 72 Q93 77 89 77 Q77 72 67 81 Z" />
            <path d="M136 78 Q124 64 108 72 Q107 77 111 77 Q123 72 133 81 Z" />
          </g>

          {/* Eyes: the whites stay, the gaze moves, the lids blink */}
          <g className="avatar-eyes">
            <ellipse cx="79" cy="91" rx="9" ry="7.5" fill="#f4ede6" />
            <ellipse cx="121" cy="91" rx="9" ry="7.5" fill="#f4ede6" />
            <g className="avatar-gaze">
              <circle cx="79" cy="91" r="5.6" fill="#4a2a17" />
              <circle cx="121" cy="91" r="5.6" fill="#4a2a17" />
              <circle cx="79" cy="91" r="2.8" fill="#0b0604" />
              <circle cx="121" cy="91" r="2.8" fill="#0b0604" />
              <circle cx="81.2" cy="88.6" r="1.8" fill="#fff" />
              <circle cx="123.2" cy="88.6" r="1.8" fill="#fff" />
            </g>
            <path d="M69.5 89 Q79 81 88.5 89" fill="none" stroke={SKIN_SHADE} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M111.5 89 Q121 81 130.5 89" fill="none" stroke={SKIN_SHADE} strokeWidth="2.6" strokeLinecap="round" />
          </g>

          {/* Broad nose with a soft highlight */}
          <path d="M94 96 Q92 106 88 109 Q92 114 100 114 Q108 114 112 109 Q108 106 106 96" fill="none" stroke={SKIN_SHADE} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="100" cy="106" rx="4" ry="3" fill="#fff" opacity="0.1" />

          {/* Mouth, by pose: a wide grin, a closed smile, or a small "o" */}
          {pose === "thinking" ? (
            <ellipse cx="103" cy="131" rx="4.5" ry="4" fill={MOUTH} />
          ) : pose === "wave" ? (
            <g>
              <path d="M80 124 Q100 152 120 124 Q100 129 80 124 Z" fill={MOUTH} />
              <path d="M83 125 Q100 129 117 125 Q115 132 100 133 Q85 132 83 125 Z" fill={TEETH} />
              <path d="M90 141 Q100 146 110 141 Q100 148 90 141 Z" fill="#a05555" opacity="0.8" />
            </g>
          ) : (
            <g>
              <path d="M82 125 Q100 142 118 125 Q100 130 82 125 Z" fill={MOUTH} />
              <path d="M85 126 Q100 130 115 126 Q113 131 100 131.5 Q87 131 85 126 Z" fill={TEETH} />
            </g>
          )}
        </g>

        {/* "Call me" hand: thumb and little finger out, as in his avatar */}
        <g className="avatar-hand">
          <path d="M166 198 L170 140" stroke={SHIRT} strokeWidth="22" strokeLinecap="round" />
          <path d="M166 198 L170 140" stroke={SHIRT_SHADE} strokeWidth="2" strokeDasharray="0 18 40" />
          <g fill={SKIN} stroke={SKIN_SHADE} strokeWidth="2">
            <rect x="167" y="72" width="11" height="40" rx="5.5" transform="rotate(-6 172 92)" />
            <rect x="146" y="128" width="9" height="24" rx="4.5" transform="rotate(48 150 140)" />
            <rect x="154" y="104" width="30" height="34" rx="12" />
          </g>
          <g stroke={SKIN_SHADE} strokeWidth="1.8" strokeLinecap="round" fill="none">
            <path d="M163 114 H182" />
            <path d="M162 121 H183" />
            <path d="M163 128 H181" />
          </g>
        </g>
      </g>

      {/* Thinking dots */}
      <g className="avatar-dots" fill="currentColor">
        <circle cx="158" cy="52" r="4" />
        <circle cx="171" cy="40" r="5" />
        <circle cx="186" cy="28" r="6" />
      </g>
    </svg>
  )
}

/** The empty chat's greeting: waves on arrival, then looks down at the box while you type. */
export function WelcomeAvatar({ typing, className }: { typing: boolean; className?: string }) {
  const [waving, setWaving] = useState(true)
  useEffect(() => {
    const timer = window.setTimeout(() => setWaving(false), 2600)
    return () => window.clearTimeout(timer)
  }, [])
  return <DavidAvatar pose={typing ? "listening" : waving ? "wave" : "idle"} className={className} />
}
