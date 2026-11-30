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
    body: <>I’m David Clinton, a Full Stack Software Engineer building production AI agents, internal operations platforms, and reliable back end systems for distributed teams worldwide. I spend my days eliminating manual busywork, taking ownership of messy problems nobody else wants to touch, and designing software that quietly scales. Pick a number or click the dot in the bottom right to flip through my facts list, or <Link href="/subscribe">subscribe by email</Link> to follow along.</>,
  },
  {
    slug: "problems",
    title: "The problems I take on",
    body: <>Every fast moving company accumulates broken workflows and manual bottlenecks that teams simply accept as the cost of doing business. I embed directly with the people on the ground, diagnose the root operational friction fast, and ship durable software that eliminates it, owning the architecture from initial schema design through production reliability.</>,
  },
  {
    slug: "my-ai",
    title: "Ask my AI",
    body: <>I built an AI assistant trained on my actual work. Paste a job description or ask about a specific system, and it will give you an honest breakdown of where my experience matches, and where I have gaps. <Link href={askAi.href}>Try it here</Link>.</>,
  },
  {
    slug: "mika",
    title: "The value I bring to Mika",
    body: <><a href={workLinks.mika}>Mika</a> sells home appliances across Kenya, Uganda and Rwanda, and its employees rely on the systems I build and support to serve thousands of customers in all three countries. I lead engineering for the core operations suite. I also inherited two legacy systems, moved them into version control and wrote the operations handbook, so the business never depends on a single person.</>,
  },
  {
    slug: "mika-records",
    title: "Saving time and correcting records at Mika",
    body: <>Intercompany order transfers used to take ~20 minutes of manual entry per order, so I built an audited automation pipeline with human in the loop exception handling to eliminate the bottleneck. Separately, I audited ~30,000 repair and warranty records against stock and accounting ledgers, uncovering 17 systemic discrepancies and delivering documented evidence to finance to reconcile the books.</>,
  },
  {
    slug: "mika-ai",
    title: "Making AI safe to use at Mika",
    body: <>I deployed an internal AI assistant connected to live company data without compromising access control. Every query is strictly scoped to the signed in user’s permissions, tool outputs are grounded to prevent hallucinated figures, and every state changing action requires explicit human sign off before execution.</>,
  },
  {
    slug: "untapped-global",
    title: "My favorite role was at Untapped Global",
    body: <><a href={workLinks.untapped}>Untapped Global</a> uses live operational data to unlock capital for small businesses in emerging markets. When I joined, investors had no guided onboarding and lacked visual visibility into their returns. I architected and shipped both the interactive product tour and the live portfolio charting experience, transforming raw financial streams into clear, self serve investor insights.</>,
  },
  {
    slug: "untapped-kyc",
    title: "Replacing manual work at Untapped Global",
    body: <>When I joined, investor identity verification (KYC) was handled entirely by hand, slowing down onboarding as volume grew. I built the end to end KYC flows and integrated automated AML and fraud screening providers to eliminate the manual review bottleneck. I also integrated Plaid so investors could link their bank accounts and fund investments directly on the platform.</>,
  },
  {
    slug: "untapped-data",
    title: "Turning data into decisions at Untapped Global",
    body: <>Investment and operations teams relied on our internal platform to make daily capital decisions. I wired up third party financial data sources with fault tolerant ingestion and error handling, aligned API contracts between design and back end teams, and maintained code quality through peer reviews across an org of 12 engineers.</>,
  },
  {
    slug: "paperspace",
    title: "My first tech job was in AI at Paperspace",
    body: <>Before DigitalOcean acquired it, Paperspace provided cloud GPU compute to <a href="https://www.prweb.com/releases/paperspace-launches-gradient-workflows-introduces-new-plans-to-compete-with-google-colab-pro-and-passes-500-000-users-873730589.html">over 500,000 developers</a> building machine learning models. Working there gave me a front row seat to practical GPU optimization and PyTorch training long before LLMs became mainstream.</>,
  },
  {
    slug: "paperspace-developers",
    title: "Helping developers build AI at Paperspace",
    body: <>Across Paperspace’s training and deployment platform, I benchmarked real world ML workflows and authored <a href={introduction.paperspaceWriting}>six hands on guides</a> covering computer vision and GPU optimization. Each article shipped with runnable Python code and performance benchmarks that helped developers squeeze more speed out of their cloud GPUs.</>,
  },
  {
    slug: "givesuite",
    title: "Supporting nonprofits at GiveSuite",
    body: <><a href={workLinks.givesuite}>GiveSuite</a> builds fundraising and donor management software for nonprofits. I rearchitected a legacy platform into a modern full stack web application, executing a zero data loss migration of historical financial records into PostgreSQL. I also optimized batch payment processing for 10,000+ record runs and integrated AI workflows to automate manual donor follow ups.</>,
  },
  {
    slug: "element-pay",
    title: "Making digital payments clear at Element Pay",
    body: <><a href={workLinks.elementPay}>Element Pay</a> helps businesses in Africa use digital dollars and receive money straight to their phones. I built the screens for invoicing, payment collection and cash withdrawals, along with the developer console that helps engineers integrate with the platform.</>,
  },
  {
    slug: "studio1hq",
    title: "Helping developers use new products at Studio1HQ",
    body: <><a href={introduction.studio1hq}>Studio1HQ</a> partners with developer first companies to drive technical adoption. I stress test new AI and infrastructure tools against real world workflows, build end to end reference applications, and publish practical implementation guides, giving engineers a clear, hands on way to evaluate fit before committing to their stack.</>,
  },
  {
    slug: "tai-ora",
    title: "Supporting schools with Tai Ora",
    body: <>I engineered core features across Tai Ora’s web and mobile applications, built on Flutter, Next.js, and Django, ahead of a production rollout across three schools. I integrated multiprovider AI chat directly into the user experience, deployed the back end infrastructure on AWS, and managed end to end releases to both the Apple App Store and Google Play.</>,
  },
  {
    slug: "icad",
    title: "Running the ICAD conference from one place",
    body: <>I built the unified web and mobile platform powering the ICAD conference end to end. On the operations side, I gave organizers a central control plane to manage paper submissions, peer reviews, room scheduling, and live attendance; on the attendee side, I shipped a companion mobile app for real time schedules and conference navigation.</>,
  },
  {
    slug: "products",
    title: "Building new products",
    body: <>I thrive in the 0 to 1 phase, taking new ideas from blank canvas and initial UI to production back end infrastructure. Across greenfield builds like Aqua Prana, SnapList, and Seep Baby (which bridges a mobile app with physical hardware), I’ve repeatedly stepped into unfamiliar domains, ramped up fast, and shipped working products end to end.</>,
  },
  {
    slug: "mobile-apps",
    title: "Building mobile apps",
    body: <>Real world field operations don’t happen on reliable WiFi. I build offline first mobile applications backed by local persistence and background sync queues, ensuring users can capture data and complete workflows seamlessly offline, with automatic, conflict safe synchronization once connectivity returns.</>,
  },
  {
    slug: "recovery",
    title: "Designing systems that recover",
    body: <>Failures in production are inevitable; prolonged downtime isn’t. I architect infrastructure with fault isolation, hardened networking, and automated backups baked in from day one, pairing structured observability with automated health checks and rollbacks so issues are isolated fast and critical business operations recover cleanly.</>,
  },
  {
    slug: "releases",
    title: "Releasing software safely",
    body: <>Shipping fast only works when deployments are reversible. Every change runs through version controlled CI/CD pipelines that snapshot databases prior to deployment, verify live health checks post release, and trigger automatic rollbacks if anything degrades, while mobile builds go through staged beta tracks before hitting general availability.</>,
  },
  {
    slug: "rates",
    title: "What I charge",
    // Keep in sync with the contracting-rate-2026 evidence record.
    body: <>I partner with teams on production AI agents grounded in company data, workflow automations that eliminate manual data transfer across existing tools, and 0 to 1 web and mobile products built and supported through launch. Engagements typically run $45 to $75/hour depending on scope and complexity. Reach out <a href={email.href}>by email</a> with what you’re building for a scoped estimate.</>,
  },
  {
    slug: "work-with-me",
    title: "Work with me",
    body: <>I partner with teams on select full time roles and high impact contract engagements. Send over the bottleneck or product you’re looking to build <a href={email.href}>by email</a>, and I’ll share how I’d architect and ship the solution. You can find my full track record of companies and roles in my <Link href="/experience">work experience</Link>.</>,
  },
]
