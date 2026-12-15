import portfolioFacts from "@/backend/internal/askai/portfolio_facts.json"
import type { ChatWorkflow, IntentName as AskAiIntent } from "@/lib/ai-client"

export type BrandIconName = "github" | "x" | "linkedin"

export const site = portfolioFacts.site

export const profile = {
  name: site.name,
  handle: "@daveclintonn",
  role: site.jobTitle,
  initials: "DC",
  avatarSrc: "/david.webp",
  contactHref: "#links",
  contactLabel: "Contact Me",
} as const

export const introduction = {
  paperspaceWriting: "https://blog.paperspace.com/author/david-clinton/",
  studio1hq: "https://www.studio1hq.com/",
} as const

export const workLinks = {
  mika: "https://mikaappliances.com/",
  givesuite: "https://givesuite.com/",
  elementPay: "https://www.elementpay.net/",
  untapped: "https://untapped-global.com/who-we-are",
} as const

export const intro = {
  headline: "I solve everyday problems with systems that run and scale.",
} as const

export type TimelineEntry = {
  id: string
  slug: string
  company: string
  iconSrc?: string
  location?: string
  arrangement?: string
  start: string
  end?: string
  description: string
  highlights?: string[]
}

export const ongoingRoleLabel = portfolioFacts.ongoingRoleLabel

export function formatRoleDates({
  start,
  end,
}: Pick<TimelineEntry, "start" | "end">) {
  return `${start} to ${end ?? ongoingRoleLabel}`
}

export const backgroundItems: TimelineEntry[] = portfolioFacts.backgroundItems

export type SocialLink = {
  label: string
  href: string
  icon: BrandIconName
}

export const socialLinks = portfolioFacts.socialLinks as SocialLink[]

export const otherProfiles: string[] = portfolioFacts.otherProfiles

// The visible link text on the site is "email me", so there is no separate
// display label that can drift out of sync with the real address.
export const email = portfolioFacts.email

// Ask AI copy follows Amazon's writing rules: short sentences, one idea each,
// specific words, no jargon, and "who does what" order. Placeholders stay
// under about 28 characters so they fit on one line of a 360px phone.
export const askAi = {
  label: "Ask AI about me",
  description: "Ask an AI assistant about my work, compare it with a role, or plan a project. It answers from my published work.",
  href: "/ask-ai",
  title: `What do you want to know`,
  placeholder: "Ask about my work",
  inputLabel: "Ask about my work",
  followUpLabel: "Ask a follow up",
  followUpPlaceholder: "Ask a follow up",
  editPlaceholder: "Edit your question",
  workflows: {
    project_scope: { label: "Plan a project", title: "What do you want to build?", placeholder: "Describe what to build", followUpPlaceholder: "Refine the brief" },
    role_fit: { label: "Compare a role", title: "How well do I fit this role?", placeholder: "Paste the job description", followUpPlaceholder: "Ask about this role" },
    interview: { label: "Interview questions", title: "What should the interview cover?", placeholder: "Paste the role description", followUpPlaceholder: "Ask about the interview" },
  },
} as const

export const newsletter = {
  href: "/subscribe",
  title: "Follow along",
  description: "New articles by email.",
  consent: "Occasional emails from David. Unsubscribe anytime.",
} as const

export const aiTaskGroups = [
  {
    id: "explore", label: "Explore my work", description: "See what I built and what it changed.", placeholder: "Ask about a project",
    tasks: [
      { label: "Show the AI systems I built", description: "Assistants and automation, with my part in each.", prompt: "Show the AI systems David has built, his contribution, and the problems they solve.", workflow: "chat" },
      { label: "Show business results", description: "Three projects and what changed for the business.", prompt: "Show three projects where David's work improved how a business operates, with supporting evidence.", workflow: "chat" },
      { label: "Explain this assistant's architecture", description: "An interactive diagram of how it works.", prompt: "Show the documented architecture of David's portfolio assistant as an interactive system diagram. Explain its connections and tradeoffs.", workflow: "chat" },
      { label: "Walk through my career", description: "Roles and dates, from published records only.", prompt: "Show a timeline of David's documented roles and contributions, using only dates supported by the evidence.", workflow: "chat" },
    ],
  },
  {
    id: "hiring", label: "Hire for a role", description: "Check my fit for a role before you call.", placeholder: "Paste a job description",
    tasks: [
      { label: "Compare a job description", description: "See which requirements my work proves, and which it does not.", prompt: "", workflow: "role_fit" },
      { label: "Prepare interview questions", description: "Questions built on my real projects.", prompt: "", workflow: "interview" },
      { label: "Show relevant experience", description: "Back end, integration and AI work, with evidence.", prompt: "Which of David's projects demonstrate backend, integration, and AI engineering experience? Show supporting evidence and what an interviewer should validate.", workflow: "chat" },
    ],
  },
  {
    id: "planning", label: "Plan a project", description: "Turn an idea into a first release we can discuss.", placeholder: "Describe your idea",
    tasks: [
      { label: "Scope an idea", description: "Describe the problem. Review a draft first release.", prompt: "", workflow: "project_scope" },
      { label: "Fix a manual process", description: "Describe the work and the result you want.", prompt: "We want to improve an existing manual process: ", workflow: "project_scope" },
      { label: "Connect two systems", description: "Find the data, access and open questions.", prompt: "We want to connect our existing systems: ", workflow: "project_scope" },
    ],
  },
] as const satisfies readonly { id: string; label: string; description: string; placeholder: string; tasks: readonly { label: string; description: string; prompt: string; workflow: ChatWorkflow }[] }[]

export const askAiStatus: Record<AskAiIntent, string> = {
  general: "Thinking",
  biography: "Reading my profile",
  rates: "Checking rates",
  experience: "Reviewing roles",
  projects: "Finding projects",
  skills: "Reviewing skills",
  technologies: "Listing tools",
  outcomes: "Finding results",
}
