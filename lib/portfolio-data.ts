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
  role: "Software Engineer 🇰🇪",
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

export const askAi = {
  label: "Ask AI about me",
  description: "Explore my work, compare a role, or scope a project with an evidence-grounded AI assistant",
  href: "/ask-ai",
  title: `What do you want to know`,
  placeholder: "Ask about my work…",
  inputLabel: "Ask about my work",
  followUpLabel: "Ask a follow-up",
  followUpPlaceholder: "Ask a follow-up…",
  workflows: {
    project_scope: { label: "Scope a project", title: "What would you like to build?", placeholder: "Ask a follow-up or refine the proposed project…" },
    role_fit: { label: "Compare a job description", title: "How does this role match?", placeholder: "Paste the role and its requirements…" },
    interview: { label: "Prepare an interview brief", title: "What should the interview cover?", placeholder: "Paste a job description or describe the role…" },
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
    id: "explore", label: "Explore my work", description: "Follow a project from the problem to the result.", placeholder: "Ask about a project, outcome, or architecture…",
    tasks: [
      { label: "AI systems", description: "Explore the assistants and automation I have built.", prompt: "Show the AI systems David has built, his contribution, and the problems they solve.", workflow: "chat" },
      { label: "Business outcomes", description: "See what changed for the people using the systems.", prompt: "Show three projects where David's work improved how a business operates, with supporting evidence.", workflow: "chat" },
      { label: "Architecture", description: "Explore documented connections and technical decisions.", prompt: "Show the documented architecture of David's portfolio assistant as an interactive system diagram. Explain its connections and trade-offs.", workflow: "chat" },
      { label: "Career timeline", description: "Explore roles, dates, and related contributions.", prompt: "Show a timeline of David's documented roles and contributions, using only dates supported by the evidence.", workflow: "chat" },
    ],
  },
  {
    id: "hiring", label: "Hiring", description: "Compare the role with demonstrated work and identify what to discuss.", placeholder: "Ask about experience or choose a hiring task…",
    tasks: [
      { label: "Compare a role", description: "Review evidence, related experience, and unverified requirements.", prompt: "", workflow: "role_fit" },
      { label: "Prepare an interview", description: "Build questions around verified projects and the role's needs.", prompt: "", workflow: "interview" },
      { label: "Relevant experience", description: "Start with capabilities supported by published work.", prompt: "Which of David's projects demonstrate backend, integration, and AI engineering experience? Show supporting evidence and what an interviewer should validate.", workflow: "chat" },
    ],
  },
  {
    id: "planning", label: "Plan a project", description: "Turn an idea into a proposed first release to discuss with David.", placeholder: "Describe an idea or choose a planning task…",
    tasks: [
      { label: "Scope an idea", description: "Answer six questions and review a proposed first release.", prompt: "", workflow: "project_scope" },
      { label: "Improve a process", description: "Describe the manual work and what a useful change would achieve.", prompt: "We want to improve an existing manual process: ", workflow: "project_scope" },
      { label: "Connect systems", description: "Identify integration needs, access boundaries, and open questions.", prompt: "We want to connect our existing systems: ", workflow: "project_scope" },
    ],
  },
] as const satisfies readonly { id: string; label: string; description: string; placeholder: string; tasks: readonly { label: string; description: string; prompt: string; workflow: ChatWorkflow }[] }[]

export const askAiStatus: Record<AskAiIntent, string> = {
  general: "Thinking…",
  biography: "Reading the profile…",
  rates: "Checking the rates…",
  experience: "Reviewing roles and companies…",
  projects: "Gathering projects…",
  skills: "Reviewing skills…",
  technologies: "Listing technologies…",
  outcomes: "Pulling together outcomes…",
}
