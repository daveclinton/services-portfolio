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
      "I architect, build, and maintain the core operations platform powering retail, logistics, and service teams across Kenya, Uganda, and Rwanda.",
    highlights: [
      "Engineered an audited automation pipeline for intercompany order entry and trip logging, eliminating roughly 20 minutes of manual work per order while routing edge cases for human review.",
      "Built and deployed a production AI assistant grounded in live company data, enforcing role based access controls and requiring explicit human approval before executing any state changing action.",
      "Audited ~30,000 historical repair and warranty records against stock and accounting ledgers, uncovering 17 systemic discrepancies and delivering documented evidence to finance.",
      "Architected end to end web and native Android applications tracking inventory, sales, deliveries, and returns, enforcing barcode verification gates and duplicate prevention prior to SAP posting.",
      "Maintain production integrations handling ~480,000 new business documents annually across five group companies, backed by transactional outbox patterns, idempotency keys, and replay tooling.",
      "Inherited two legacy shop sales and repair systems, migrating code into version control, stripping hardcoded credentials, and stabilizing daily operations.",
      "Authored comprehensive operational runbooks and deployment handbooks so engineers can reliably operate, debug, and support production systems.",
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
      "I evaluate emerging AI and developer infrastructure tools hands on, shipping full stack reference applications and practical technical guides that help engineers adopt them in production.",
  },
  {
    id: "2024-01",
    slug: "tai-ora",
    company: "Tai Ora",
    arrangement: "Remote, part time contract",
    start: "Jan 2024",
    end: "Sep 2026",
    description:
      "I integrated configurable, multiprovider AI chat across Flutter, Next.js, and Django applications, deployed the back end infrastructure on AWS, and supported production releases across three schools.",
  },
  {
    id: "2024-09",
    slug: "givesuite",
    company: "GiveSuite · Element Pay",
    arrangement: "Remote, part time contract",
    start: "Sep 2024",
    end: "Jun 2025",
    description:
      "I rearchitected a legacy fundraising platform into a modern full stack web app at GiveSuite, executing a zero data loss financial migration from SAP HANA to PostgreSQL and accelerating 10,000+ record payment batches, while building core invoicing, cash out, and developer console interfaces for Element Pay’s stablecoin payments platform.",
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
      "I built and maintained both the investor facing platform processing capital deployments and the internal operations suite used daily to manage portfolio performance.",
    highlights: [
      "Built an interactive product onboarding tour from scratch to guide new investors through the platform.",
      "Engineered real time portfolio dashboards and charting views so investors could track capital allocation and returns at a glance.",
      "Replaced manual identity reviews with automated KYC flows backed by third party AML and fraud screening integrations.",
      "Integrated Plaid to enable seamless bank linking and direct in app investment funding.",
      "Owned key workflows on the internal management platform powering daily investment and operations decisions.",
      "Wired up external financial data pipelines with resilient error handling and real time data ingestion.",
      "Participated in peer code reviews across an org of 12 engineers while bridging product design and back end teams on API contracts and UI execution.",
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
      "My first role in tech, working hands on with cloud GPU infrastructure and machine learning workflows years before generative AI became mainstream.",
    highlights: [
      "Ran reproducible benchmarks on cloud GPU instances to help ML engineers optimize compute utilization and training throughput.",
      "Published six technical deep dives with runnable Python code covering computer vision, mixed precision training, and model performance tuning.",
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
  description: "Subscribe to my weekly newsletter for instant updates.",
  consent: "By subscribing, you agree to occasional emails from David. Free to read. Unsubscribe anytime.",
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
