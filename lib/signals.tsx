import Link from "next/link"
import type { ReactNode } from "react"
import { askAi, email, introduction, workLinks } from "@/lib/portfolio-data"

/** The slug is the address people share, so keep it when the title changes. */
export type Signal = { slug: string; title: string; body: ReactNode }

/**
 * The home page, in the confident engineer voice of the user's own intro
 * (start-here). No em dashes, en dashes or hyphens in the copy.
 */
export const signals: Signal[] = [
  {
    slug: "start-here",
    title: "Start here",
    body: <>I’m David Clinton, a software engineer in Nairobi. I build AI assistants, business systems, and web and mobile apps. My work helps teams spend less time on manual tasks. <Link href="/experience">See my experience</Link> or <a href={email.href}>email me</a>.</>,
  },
  {
    slug: "problems",
    title: "Problems I solve",
    body: <>I work with the people doing the job to find what slows them down. Then I build and support the software to fix it, from the database through to daily use.</>,
  },
  {
    slug: "my-ai",
    title: "Ask my AI",
    body: <>Ask about my projects, compare my experience with a job description, or plan a project. The assistant answers from my published work and points out gaps. <Link href={askAi.href}>Ask AI about me</Link>.</>,
  },
  {
    slug: "mika",
    title: "Business systems at Mika",
    body: <>I lead engineering for <a href={workLinks.mika}>Mika’s</a> operations systems across Kenya, Uganda and Rwanda. I also maintain two older systems, moved their code into version control, and wrote a handbook so other engineers can support them.</>,
  },
  {
    slug: "mika-records",
    title: "Less manual work at Mika",
    body: <>I automated order transfers that took about 20 minutes of manual entry each, with an audit trail and human review for exceptions. I also checked about 30,000 repair and warranty records against stock and accounts, finding 17 recurring discrepancies for finance to resolve.</>,
  },
  {
    slug: "mika-ai",
    title: "AI with access controls at Mika",
    body: <>I built an AI assistant that answers from live company data. It can only access what the signed in user is allowed to see. A person must approve any action that changes data.</>,
  },
  {
    slug: "untapped-global",
    title: "Investor tools at Untapped Global",
    body: <><a href={workLinks.untapped}>Untapped Global</a> funds small businesses using their operational data. I built an onboarding tour and live portfolio charts so investors could get started and track their returns.</>,
  },
  {
    slug: "untapped-kyc",
    title: "Faster onboarding at Untapped Global",
    body: <>I replaced manual identity checks with automated identity, money laundering and fraud screening. I also connected Plaid so investors could link a bank account and fund investments without leaving the platform.</>,
  },
  {
    slug: "untapped-data",
    title: "Reliable data at Untapped Global",
    body: <>I connected financial data sources to the internal investment platform, with error handling for failed updates. I also worked on API contracts and reviewed code with a team of 12 engineers.</>,
  },
  {
    slug: "paperspace",
    title: "My first tech role: Paperspace",
    body: <>At Paperspace, I worked with cloud GPUs and PyTorch training. The platform served <a href="https://www.prweb.com/releases/paperspace-launches-gradient-workflows-introduces-new-plans-to-compete-with-google-colab-pro-and-passes-500-000-users-873730589.html">over 500,000 developers</a> before DigitalOcean acquired it.</>,
  },
  {
    slug: "paperspace-developers",
    title: "Practical guides at Paperspace",
    body: <>I tested machine learning workloads and wrote <a href={introduction.paperspaceWriting}>six guides</a> on computer vision and GPU performance. Each included runnable Python code and benchmarks.</>,
  },
  {
    slug: "givesuite",
    title: "Fundraising tools at GiveSuite",
    body: <>I rebuilt <a href={workLinks.givesuite}>GiveSuite’s</a> fundraising platform and moved its financial records to PostgreSQL without losing data. I also improved payment batches of over 10,000 records and automated donor follow ups with AI.</>,
  },
  {
    slug: "element-pay",
    title: "Payment tools at Element Pay",
    body: <>For <a href={workLinks.elementPay}>Element Pay</a>, I built invoicing, payment collection and cash withdrawal screens, plus a console for developers connecting to the platform.</>,
  },
  {
    slug: "studio1hq",
    title: "Developer guides at Studio1HQ",
    body: <>At <a href={introduction.studio1hq}>Studio1HQ</a>, I test AI and infrastructure tools, build working example apps, and write guides that help engineers decide whether a tool fits their project.</>,
  },
  {
    slug: "tai-ora",
    title: "School apps at Tai Ora",
    body: <>I built web and mobile features for Tai Ora’s rollout across three schools, using Flutter, Next.js and Django. I added AI chat, deployed the back end on AWS, and managed releases to the App Store and Google Play.</>,
  },
  {
    slug: "icad",
    title: "Conference tools for ICAD",
    body: <>I built a web platform for paper submissions, peer reviews, room schedules and attendance. The companion mobile app gave attendees live schedules and conference navigation.</>,
  },
  {
    slug: "products",
    title: "Building new products",
    body: <>I take ideas from the first screens to a working product. My projects include Aqua Prana, SnapList and Seep Baby, which connects a mobile app to physical hardware.</>,
  },
  {
    slug: "mobile-apps",
    title: "Building mobile apps",
    body: <>I build mobile apps that work without a connection. They save data on the device and sync it when the connection returns, with checks to resolve conflicts.</>,
  },
  {
    slug: "recovery",
    title: "Recovering from failures",
    body: <>I use backups, health checks and logs to find failures and restore service. I design systems so a failure in one part does not take down everything else.</>,
  },
  {
    slug: "releases",
    title: "Releasing software safely",
    body: <>I use version controlled deployments, database snapshots and health checks to make releases easier to verify and reverse. Mobile apps go through beta testing before wider release.</>,
  },
  {
    slug: "rates",
    title: "What I charge",
    // Keep in sync with the contracting-rate-2026 evidence record.
    body: <>My rate is $45 to $75/hour, depending on the work. I build AI assistants, automate business processes, and launch web and mobile products. <a href={email.href}>Email me</a> with your project for an estimate.</>,
  },
  {
    slug: "work-with-me",
    title: "Work with me",
    body: <>I’m open to full time roles and contract projects. <a href={email.href}>Email me</a> about the problem you want to solve, or <Link href="/experience">see my work experience</Link>.</>,
  },
]
