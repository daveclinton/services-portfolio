# Interview Prep: React Digital, Software Engineer

Resume: `resume/React_Digital_Software_Engineer.pdf`. Referral through Val; the job description doesn't name the company, so find out who it is before the interview if you can.

**What they care about most:** solid React, Next.js and TypeScript, working with APIs, testing, and owning things in production. Expect a technical round with React questions and maybe a live coding exercise or take home.

**Before the call:** ask Val what the team builds, what the interview stages are, and whether there is live coding. Open your own site's code (`daveclintonn.cc`) so you can talk about it concretely: App Router, static generation, revalidation by webhook, sitemap, Open Graph images.

---

## 1. "Tell me about yourself"

> I'm a software engineer with six years of experience, mostly building production web applications in React, Next.js and TypeScript. Right now I lead engineering for the core operations suite at Mika, a home appliance group in Kenya, Uganda and Rwanda. I built the web app, back end services and schema for inventory, deliveries and returns, with around 1,600 automated tests, and a real time dashboard with 14 operational health checks for management, where financial figures are shown only to people with the right permissions.
>
> Before that I was a frontend engineer at Untapped Global for two years, building the corporate site and investor dashboards in React and Next.js from Figma designs, and I published three chart packages for Apache Superset to npm. I've also done contract frontend work for a stablecoin payments platform: invoicing, payment collection and a developer console.
>
> I'm comfortable across the stack, but I enjoy the frontend most when it sits on top of real data and has to be correct. Val told me about this role and it looked like a strong fit.

About 90 seconds.

---

## 2. React and Next.js questions

**"Server Components vs Client Components?"**
> Server Components render on the server, can fetch data directly and send no JavaScript for themselves. I use them by default. I add `"use client"` only where I need state, effects, event handlers or browser APIs, and I push that boundary as far down the tree as I can so most of the page stays server rendered.

**"SSR vs static generation vs ISR?"**
> Static when content changes rarely, server rendering when it depends on the request, like the user or cookies, and incremental regeneration in between. My own site is statically generated, and a secured webhook triggers on demand revalidation when content changes, so pages stay fast but update immediately.

**"When do you use `useEffect`, and what goes wrong with it?"**
> For syncing with something outside React: subscriptions, timers, browser APIs. Common mistakes are using it to compute derived state, which should just be calculated during render, and fetching data in it without handling race conditions and cleanup. For data fetching I use TanStack Query or server components instead.

**"How do you manage state?"**
> Server state in TanStack Query, with caching and invalidation. Local UI state in component state. Shared client state, when it's really needed, in something small like Zustand. Most "global state" problems are server state in disguise.

**"How do you find and fix a slow React page?"**
> Measure first: React DevTools profiler and the browser performance tab. Usually it's unnecessary re renders, a huge list without virtualization, or too much client JavaScript. Fixes: move work to the server, memoize where the profiler shows it helps, split code, virtualize long lists.

**"How do you handle forms and validation?"**
> Validate on the client for feedback and always again on the server. Show a preview before anything important is saved. At Mika staff see a preview before records are written, which cut a lot of mistakes.

**"Accessibility?"**
> Semantic HTML first, real buttons and labels, keyboard navigation and focus states. I use Radix and shadcn/ui primitives because they handle a lot of the ARIA work correctly.

---

## 3. TypeScript, testing, APIs

**"How do you use TypeScript well?"**
> Strict mode, types at the API boundary, ideally generated or validated at runtime so the frontend can't silently drift from the back end. Discriminated unions for states like loading, error, and success, so impossible states can't be represented.

**"How do you test frontend code?"**
> Vitest for logic and components, Playwright for the critical user flows end to end. At Mika the platform has around 1,600 automated tests. I test behavior the user sees, not implementation details.

**"How do you handle API errors in the UI?"**
> Every request has loading, error and empty states designed, not just the happy path. Retries for transient failures, clear messages for real ones, and never lose what the user typed.

---

## 4. Possible live coding

Practice these in TypeScript without AI help, 20 to 30 minutes each:
- A searchable, filterable list fetching from an API, with loading and error states.
- A debounced search input (custom hook).
- A form with validation and a submit state.
- Pagination or infinite scroll.

Talk while you code: say what you're doing and why. Get it working first, then clean it up.

---

## 5. Behavioral

**"Tell me about a production incident."** Use your real Mika incident: what broke, how you found out, how you limited the impact, the root cause, and what you changed afterwards.

**"Tell me about a disagreement in code review."** Use a real example from Untapped (a team of 12 engineers) or Mika.

**"Turning a Figma design into production?"**
> At Untapped I built the corporate site and dashboards from Figma. I check the design for missing states early, like empty, error, loading and mobile, and agree on them with the designer before building, so we don't find out at the end.

---

## 6. Questions to ask them

1. What does the product do, and who uses it?
2. What's the stack: Next.js version, App Router or Pages, how is data fetched?
3. How do you test and deploy? How often do you release?
4. What would success look like for this role after six months?
5. How is the team structured, and who would I work with most?
