import type { ChatWorkflow, IntentName as AskAiIntent } from "@/lib/ai-client"

export type BrandIconName = "github" | "x" | "linkedin"

export const site = {
  name: "David Clinton",
  legalName: "David Clinton Hellen",
  alternateNames: ["David Clinton Hellen", "Dave Clinton", "daveclintonn"],
  jobTitle: "Software Engineer",
  title: "David Clinton | Software Engineer in Kenya",
  description:
    "David Clinton is a software engineer in Nairobi, Kenya. He solves everyday business problems and designs systems that run and scale.",
  url: "https://www.daveclintonn.cc",
  location: { country: "Kenya", countryCode: "KE" },
} as const

export const profile = {
  name: "David Clinton",
  handle: "@daveclintonn",
  role: "Software Engineer",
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

export const ongoingRoleLabel = "Present"

export function formatRoleDates({
  start,
  end,
}: Pick<TimelineEntry, "start" | "end">) {
  return `${start} to ${end ?? ongoingRoleLabel}`
}

export const backgroundItems: TimelineEntry[] = [
  {
    id: "2025-10",
    slug: "mika",
    company: "Mika (Ideal Appliances)",
    iconSrc: "/mika.webp",
    location: "Nairobi, Kenya",
    arrangement: "Full time",
    start: "Oct 2025",
    description:
      "I build and maintain the systems used by retail, delivery, and service teams across Kenya, Uganda, and Rwanda.",
    highlights: [
      "Automated order entry and trip logging, saving about 20 minutes per order, with an audit trail and human review for exceptions.",
      "Built an AI assistant using live company data, with user access controls and human approval before changing data.",
      "Checked about 30,000 repair and warranty records against stock and accounts. Documented 17 recurring discrepancies for finance.",
      "Built web and Android apps for inventory, sales, deliveries, and returns, with barcode checks and duplicate prevention before posting to SAP.",
      "Maintain integrations handling about 480,000 new documents a year across five companies, with safe retries and recovery tools.",
      "Stabilized two older sales and repair systems, moved their code into version control, and removed hardcoded credentials.",
      "Wrote operations and deployment guides so other engineers can support the systems.",
    ],
  },
  {
    id: "2024-05",
    slug: "studio1hq",
    company: "Studio1HQ",
    iconSrc: "/studio1hq.webp",
    arrangement: "Remote, part time contract",
    start: "May 2024",
    description:
      "I test AI and infrastructure tools, build example apps, and write practical guides for engineers.",
  },
  {
    id: "2024-01",
    slug: "tai-ora",
    company: "Tai Ora",
    arrangement: "Remote, part time contract",
    start: "Jan 2024",
    end: "Sep 2026",
    description:
      "I added AI chat to Flutter, Next.js, and Django apps, deployed the back end on AWS, and supported releases across three schools.",
  },
  {
    id: "2024-09",
    slug: "givesuite",
    company: "GiveSuite · Element Pay",
    arrangement: "Remote, part time contract",
    start: "Sep 2024",
    end: "Jun 2025",
    description:
      "At GiveSuite, I rebuilt the fundraising app, moved financial records from SAP HANA to PostgreSQL without data loss, and improved payment batches of over 10,000 records. At Element Pay, I built invoicing, cash withdrawal, and developer console screens.",
  },
  {
    id: "2022-05",
    slug: "untapped-global",
    company: "Untapped Global",
    iconSrc: "/untapped.webp",
    location: "Nairobi, Kenya",
    arrangement: "Hybrid, full time",
    start: "May 2022",
    end: "May 2024",
    description:
      "I built the investor platform and internal tools for managing investments and portfolio performance.",
    highlights: [
      "Built an onboarding tour for new investors.",
      "Built live portfolio charts showing investments and returns.",
      "Automated identity checks with money laundering and fraud screening services.",
      "Connected Plaid for bank linking and investment funding.",
      "Maintained the internal tools used for daily investment decisions.",
      "Connected external financial data sources with error handling for failed updates.",
      "Reviewed code with 12 engineers and worked with design and back end teams on APIs and interfaces.",
    ],
  },
  {
    id: "2021-01",
    slug: "paperspace",
    company: "Paperspace (now DigitalOcean)",
    iconSrc: "/paperspace.webp",
    arrangement: "Remote, full time",
    start: "Jan 2021",
    end: "Feb 2022",
    description:
      "My first tech role, working with cloud GPUs and machine learning workloads.",
    highlights: [
      "Benchmarked cloud GPUs to help engineers improve training speed and resource use.",
      "Published six guides with runnable Python code on computer vision, mixed precision training, and model performance.",
    ],
  },
]

export type SocialLink = {
  label: string
  href: string
  icon: BrandIconName
}

export const socialLinks: SocialLink[] = [
  { label: "GitHub", href: "https://github.com/daveclinton", icon: "github" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/clintondavid46/", icon: "linkedin" },
  { label: "Twitter / X", href: "https://x.com/daveclintonn", icon: "x" },
]

export const otherProfiles: string[] = [
  "https://substack.com/@daveclintonn",
  "https://www.instagram.com/daveclintonn/",
  "https://www.threads.net/@daveclintonn",
  "https://blog.paperspace.com/author/david-clinton/",
]

// The visible link text on the site is "email me", so there is no separate
// display label that can drift out of sync with the real address.
export const email = {
  href: "mailto:maze-golds-8l@icloud.com",
} as const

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
      { label: "Scope an idea", description: "Answer six questions. Get a draft first release.", prompt: "", workflow: "project_scope" },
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
