import type { ReactNode } from "react"
import type { Signal } from "@/lib/signals"
import archive from "@/lib/bookmarks-archive.json"

/**
 * Every Twitter bookmark saved from 2021 to December 2026, cleared in one go.
 * bookmarks-archive.json holds all of them, sorted into the sections below by
 * topic keywords, with a short excerpt and the source link. Its excerpts have
 * dashes replaced, slurs masked and Swahili posts listed by link only. The
 * picks are the ones still worth opening. No em dashes, en dashes or hyphens
 * in the copy.
 */
type Saved = { u: string; a: string; d: string; t: string }
const saved = archive as Record<string, Saved[]>

export const bookmarksTotal = Object.values(saved).reduce((sum, list) => sum + list.length, 0)

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const month = (d: string) => `${MONTHS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`

/** The whole section, newest first, grouped by year, folded away until asked for. */
function all(section: string): ReactNode {
  const list = saved[section] ?? []
  const years = [...new Set(list.map((item) => item.d.slice(0, 4)))]
  return (
    <details className="bookmark-archive">
      <summary>Show all {list.length.toLocaleString("en")} bookmarks</summary>
      {years.map((year) => (
        <section key={year} aria-label={year}>
          <h3 className="signal-meta">{year}</h3>
          <ul className="signal-points">
            {list.filter((item) => item.d.startsWith(year)).map((item) => (
              <li key={item.u}>
                <a href={item.u}>{item.t}</a>, {item.a}, {month(item.d)}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </details>
  )
}

const count = (section: string) => `${(saved[section]?.length ?? 0).toLocaleString("en")} bookmarks`

type Pick = { href: string; title: string; by: string }

const picks = (items: Pick[]): ReactNode => (
  <ul className="signal-points">
    {items.map((item) => (
      <li key={item.href}>
        <a href={item.href}>{item.title}</a>, {item.by}
      </li>
    ))}
  </ul>
)

const meta = (count: string) => <p className="signal-meta">{count}</p>

export const bookmarks: Signal[] = [
  {
    slug: "start-here",
    title: "Start here",
    body: (
      <>
        <p>From 2021 to December 2026 I bookmarked {bookmarksTotal.toLocaleString("en")} posts on Twitter and told myself I would read them later. I cleared them all. Before they went, I sorted every one by topic, so this is the whole pile at a glance. Each topic lists the few still worth opening, and every single bookmark with a link back to the original post.</p>
        <p>2022 was the busiest year with 531 saves, followed by 2024 and 2026 with about 410 each. Pick a number, or click the dot in the bottom right to go through them in order.</p>
      </>
    ),
  },
  {
    slug: "design",
    title: "Design, UI and animation",
    body: (
      <>
        {meta(count("design"))}
        <p>The biggest technical pile: component libraries, motion references, landing pages and small interaction details. Most of 2026 is design engineering, the work of making an interface feel finished.</p>
        {picks([
          { href: "https://x.com/emilkowalski/status/2131439559682777407", title: "The emil design eng skill for agents", by: "Emil Kowalski" },
          { href: "https://x.com/emilkowalski/status/2074169272717152716", title: "A short list of favourite UI libraries", by: "Emil Kowalski" },
          { href: "https://x.com/emilkowalski/status/2077404975555031509", title: "A skill that finds where motion helps and where it does not", by: "Emil Kowalski" },
          { href: "https://x.com/carmguti/status/1891634231681613902", title: "American and Japanese landing pages side by side", by: "Carmen Gutierrez" },
          { href: "https://x.com/davidhaz/status/2080224101432447094", title: "Canvas UI, real interface components rendered in canvas", by: "David Haz" },
          { href: "https://x.com/voidyaps/status/2102817538229063855", title: "A list of UI and micro interaction resources", by: "void." },
        ])}
        {all("design")}
      </>
    ),
  },
  {
    slug: "ai",
    title: "AI, agents and LLM tooling",
    body: (
      <>
        {meta(count("ai"))}
        <p>Mostly from 2025 and 2026: coding agents, harnesses, prompts, model launches and teams writing about how agents changed the way they ship.</p>
        {picks([
          { href: "https://x.com/karpathy/status/1887211193099825254", title: "Deep Dive into LLMs like ChatGPT, three and a half hours", by: "Andrej Karpathy" },
          { href: "https://x.com/theo/status/2117213872348348429", title: "What a harness actually is", by: "Theo" },
          { href: "https://x.com/poteto/status/2102050467505430555", title: "How one engineer shipped 2,500 PRs in a month", by: "lauren" },
          { href: "https://x.com/AnthropicAI/status/2113390212911083894", title: "Using Claude to formally verify software at scale", by: "Anthropic" },
          { href: "https://x.com/mustafa01ali/status/2112279668342538469", title: "Agents that fix Shopify's mobile crashes and explain the fix on video", by: "Mustafa Ali" },
          { href: "https://x.com/xDinoDeer/status/2115090047766819252", title: "Stanford CS329Z, Engineering AI Agents", by: "DinoDeer" },
        ])}
        {all("ai")}
      </>
    ),
  },
  {
    slug: "front-end",
    title: "Front end, web and mobile",
    body: (
      <>
        {meta(count("front-end"))}
        <p>React patterns, Next.js, Expo and React Native, browser APIs, and a long run of beginner threads from 2021 and 2022.</p>
        {picks([
          { href: "https://x.com/alvinsng/status/2033969062834045089", title: "Why one team banned useEffect", by: "Alvin Sng" },
          { href: "https://x.com/emilkowalski/status/2087150812761858367", title: "Small tricks that make a web app feel native on mobile", by: "Emil Kowalski" },
          { href: "https://x.com/leerob/status/2120182450416500819", title: "What to teach kids who want to build for the web today", by: "Lee Robinson" },
          { href: "https://x.com/Prathkum/status/1494005892747980803", title: "One free interactive site for each part of the stack", by: "Pratham" },
          { href: "https://x.com/leerob/status/1844561956780286057", title: "A developer's fresh macOS setup", by: "Lee Robinson" },
        ])}
        {all("front-end")}
      </>
    ),
  },
  {
    slug: "back-end",
    title: "Back end and system design",
    body: (
      <>
        {meta(count("back-end"))}
        <p>Databases, networking, scaling stories and build it from scratch projects. The engineering blog posts here are the ones that aged best.</p>
        {picks([
          { href: "https://x.com/gxjo_dev/status/2130151845087891895", title: "Stanford CS144, where you implement TCP yourself", by: "gxjo" },
          { href: "https://x.com/GonnabeNikhil/status/2124757446606671896", title: "System design in 40 animated lessons", by: "Nikhil Mourya" },
          { href: "https://x.com/hnasr/status/1852537428227375482", title: "The fundamentals of being a good back end engineer", by: "Hussein Nasser" },
          { href: "https://x.com/triggerdotdev/status/2105326971320443307", title: "Upgrading a 56TB Postgres database with almost no downtime", by: "Trigger.dev" },
          { href: "https://x.com/Anishdotcom/status/2113119961426321882", title: "How Uber built its global rate limiter", by: "anish" },
          { href: "https://x.com/biraj21_/status/1805197893126721684", title: "A list of from scratch projects, from a TCP server in C up", by: "Biraj" },
          { href: "https://x.com/levelsio/status/2019056230866595874", title: "A $2.50 VPS locked down with Tailscale, step by step", by: "Pieter Levels" },
        ])}
        {all("back-end")}
      </>
    ),
  },
  {
    slug: "fundamentals",
    title: "Programming and computer science",
    body: (
      <>
        {meta(count("fundamentals"))}
        <p>Courses, books, interview prep and the university topics self taught developers tend to skip. Most of it was saved in 2021 and 2022.</p>
        {picks([
          { href: "https://x.com/ossia/status/1582795067353600005", title: "Harvard CS50, the full lecture series", by: "freeCodeCamp" },
          { href: "https://x.com/VittoStack/status/1469990101669367810", title: "A free computer science degree on GitHub", by: "Vitto Rivabella" },
          { href: "https://x.com/kacieahmed/status/1505563416370597893", title: "The university topics self taught developers miss", by: "Kacie Ahmed" },
          { href: "https://x.com/FFmpeg/status/1953747403959378168", title: "The book FFmpeg recommends for learning C", by: "FFmpeg" },
          { href: "https://x.com/TrisH0x2A/status/1884688446574506073", title: "Patterns for solving LeetCode problems", by: "Trish" },
          { href: "https://x.com/lexfridman/status/1903503253209251870", title: "Lex Fridman's conversation with ThePrimeagen", by: "Lex Fridman" },
        ])}
        {all("fundamentals")}
      </>
    ),
  },
  {
    slug: "jobs",
    title: "Jobs and job hunting",
    body: (
      <>
        {meta(count("jobs"))}
        <p>Open roles, remote job boards, interview advice and application templates. Most of the roles have long closed, but the search techniques still work.</p>
        {picks([
          { href: "https://x.com/Chioma__Amadi/status/2041032677147410626", title: "The subreddits where remote jobs get posted", by: "Chioma Amadi" },
          { href: "https://x.com/Kolokodess/status/1724551711417680066", title: "Search LinkedIn posts for “I’m hiring for” to reach hiring managers", by: "Kolokodess" },
          { href: "https://x.com/reactive_dude/status/1576931853927591936", title: "Answering “tell me about yourself”", by: "Reactive Dude" },
          { href: "https://x.com/freeCodeCamp/status/1812895403731218883", title: "Preparing for the behavioural part of developer interviews", by: "freeCodeCamp" },
          { href: "https://x.com/Halosznn_/status/2071522930085994964", title: "500 job application email templates by role", by: "Halo" },
          { href: "https://x.com/usejobbie/status/2117668479285252254", title: "A free sheet of 8,691 startup roles", by: "Jobbie" },
        ])}
        {all("jobs")}
      </>
    ),
  },
  {
    slug: "technical-writing",
    title: "Technical writing",
    body: (
      <>
        {meta(count("technical-writing"))}
        <p>Where to pitch developer articles, what pays, and how to write documentation people actually read.</p>
        {picks([
          { href: "https://x.com/The_GreatBonnie/status/1472265694121283594", title: "Earning from technical writing as a developer", by: "Bonnie" },
          { href: "https://x.com/VittoStack/status/1439166979752013825", title: "Ten sites that pay technical writers", by: "Vitto Rivabella" },
          { href: "https://x.com/Rapid_API/status/1574400144715415554", title: "How to write excellent API documentation", by: "RapidAPI" },
          { href: "https://x.com/Contentreio/status/1707700398813810914", title: "Fourteen profitable technical writing niches", by: "Contentre" },
          { href: "https://x.com/georgeselkhoury/status/1643614281928245248", title: "Software Engineering Tidbits, a newsletter worth following", by: "George El Khoury" },
        ])}
        {all("technical-writing")}
      </>
    ),
  },
  {
    slug: "security",
    title: "Security",
    body: (
      <>
        {meta(count("security"))}
        <p>A small pile that grew fast in late 2026, when AI assisted vulnerability research turned up critical flaws in PHP.</p>
        {picks([
          { href: "https://x.com/CloudflareDev/status/2118013149538390253", title: "Cloudflare's open source security audit skill for coding agents", by: "Cloudflare Developers" },
          { href: "https://x.com/OpenAI/status/2112945805686604033", title: "Checking whether a website is exposed to the PHP flaws", by: "OpenAI" },
          { href: "https://x.com/NCSC/status/2112848265074847828", title: "The UK NCSC advisory on updating PHP", by: "NCSC UK" },
          { href: "https://x.com/grittygrease/status/2126899325032865874", title: "Two textbooks for symmetric and asymmetric cryptography", by: "Nick Sullivan" },
          { href: "https://x.com/hackaday/status/2080294245462655130", title: "Encryption in the 1790s", by: "Hackaday" },
        ])}
        {all("security")}
      </>
    ),
  },
  {
    slug: "business",
    title: "Business, marketing and copywriting",
    body: (
      <>
        {meta(count("business"))}
        <p>Copywriting threads from 2021, and newer notes on distribution and on how companies adopt AI.</p>
        {picks([
          { href: "https://x.com/alexgarcia_atx/status/1491056724270141445", title: "Bad marketing copy next to good marketing copy", by: "Alex Garcia" },
          { href: "https://x.com/alexgarcia_atx/status/1416777142445166592", title: "Why Amazon teaches its employees to write", by: "Alex Garcia" },
          { href: "https://x.com/jmoserr/status/1417141231075749889", title: "Ten copywriting tips that lift clicks and conversions", by: "Jacob Moser" },
          { href: "https://x.com/tuanle/status/2115096249133420865", title: "What 3 billion views taught one marketer about psychology", by: "Tuan Le" },
          { href: "https://x.com/mardehaym/status/2118750149937713584", title: "The twelve questions executives ask about AI implementation", by: "Mark Ajzenstadt" },
        ])}
        {all("business")}
      </>
    ),
  },
  {
    slug: "everything-else",
    title: "Everything else",
    body: (
      <>
        {meta(count("everything-else"))}
        <p>The rest is life: football threads, Game of Thrones, Nairobi food and weekend spots, app and phone tips, and plenty of memes. They did their job the day I saved them, but they are all listed below too.</p>
        {all("everything-else")}
      </>
    ),
  },
]
