# Interview Prep: Senior Full Stack Engineer (Node.js/TypeScript + React), Fleet Telematics Client

Resume: `resume/Fleet_Telematics_Senior_Full_Stack_Engineer.pdf`. Remote, paid in USD, through a recruiter. The client builds telematics for heavy duty fleets (trucks, buses, garbage trucks) and ingests continuous vehicle data.

**What they care about most:** strong TypeScript on both sides, React dashboards and maps, Node.js APIs in Fastify following *their* shared libraries, Postgres, and working in an existing platform without reinventing it. They also want someone who documents what they built and how they verified it.

**Your strongest cards:** you already work in fleet and location data at Mika: Wialon telematics (~133,000 trips), live driver maps in MapLibre, geofencing, route dispatch. Very few candidates will have that. Lead with it.

**Your gap:** Fastify. Your Node.js back ends are Next.js route handlers, tRPC, Drizzle and Prisma; your biggest back ends are Python and Go. Prepare by building a small Fastify service before the assessment (see the last section).

---

## 1. "Tell me about yourself"

> I'm a full stack engineer with six years of experience, and I lead engineering for the core operations suite at Mika, a home appliance group in Kenya, Uganda and Rwanda. A lot of that work is close to what you do: we sync fleet trips from Wialon telematics, about 133,000 trip records so far, I built the last mile delivery console with live driver maps in MapLibre, route building and dispatch, and I implemented geofencing for dealer visits and warehouse presence.
>
> On the front end, I rebuilt our operations console from scratch in React 19, Next.js and TypeScript: data heavy tables, filters and live dashboards. On the back end, I've built typed APIs with Zod, tRPC, Drizzle and Prisma over Postgres, and our main platform has about 1,600 automated tests.
>
> I'm comfortable joining an established platform. I took over legacy systems at Mika, and I lead our systems handbook, so documenting what I built and how I verified it is already part of how I work.

About 90 seconds.

---

## 2. Why this role

> I already enjoy the hardest parts of it: maps, location data and dashboards that have to stay fast with a lot of data. Doing that for a platform built around vehicle data, in a mature TypeScript setup, is exactly where I want to go deeper.

---

## 3. TypeScript

**"How do you use TypeScript across a whole system?"**
> One source of truth for each contract. I define schemas with Zod at the API boundary and infer the types from them, so validation and types can't drift. On the database side I use typed access with Drizzle or Prisma, so a schema change breaks the build instead of production. Strict mode on, no `any` at boundaries, and discriminated unions for states.

**"What's the difference between `unknown` and `any`? When do you use generics?"**
> `any` switches type checking off; `unknown` forces you to narrow before use, so external data should be `unknown` until validated. Generics when a function or component works over many types but must keep the relationship between input and output, like a typed table component over a row type.

---

## 4. React, dashboards and maps

**"How do you keep a data heavy dashboard fast?"**
> Paginate or virtualize big tables, filter and aggregate on the server rather than shipping everything to the browser, cache server state with TanStack Query, and avoid re rendering the whole page when one filter changes. Profile before optimizing.

**"How do you render many live vehicle positions on a map?"**
> Use a GPU rendered map like MapLibre and draw vehicles as a GeoJSON source and layer, not one React component per marker. Update the source data in place when positions change, throttle updates, and cluster at low zoom. On the Mika delivery console I show live driver locations this way.

**"How would you implement a polygon geofence rule?"**
> Be honest: at Mika the geofences are circles, so the check is Haversine distance against a radius. For polygons I'd use point in polygon, ideally in PostGIS (`ST_Contains`) or a library like Turf on the server. The harder part is the same in both cases, and that's what I've already handled: GPS jitter, so you need a buffer or dwell time before you call an exit, deduplicating events per device, and deciding on the server whether a report is credible.

**"How do you manage state in a large React app?"**
> Server state in TanStack Query, local state in components, and a small store like Zustand only for truly shared client state. Map state, like the viewport and selected vehicle, lives close to the map.

---

## 5. Node.js, Fastify, microservices

**"Have you used Fastify?"**
> Not in production. My Node.js back ends are Next.js route handlers and tRPC with Zod, Drizzle and Prisma, and I've built larger back ends in Django and Go. Fastify's model maps directly to what I do: JSON schemas per route, which is the same idea as Zod validation, plugins and hooks like middleware, and typed request and reply. I've built a small Fastify service to get hands on with it. *(Do this before the interview, see below.)*

**"What does a microservices mindset mean to you?"**
> Follow the shared library and template, don't invent your own pattern per service. Each service owns its data, talks through clear contracts, and handles the other side being down: timeouts, retries with backoff, idempotency keys. I built a transactional outbox at Mika for exactly that, so updates to SAP are never lost or duplicated.

**"How do you handle continuous data ingestion from vehicles?"**
> Accept fast, process separately. Validate and store the raw event quickly, then process it in a worker. Make processing idempotent per device and event ID so duplicates and retries are safe; that's how our geofence events work. Index by vehicle and time, and aggregate for dashboards rather than querying raw points.

---

## 6. Postgres and AWS

**"Write a query: the latest position per vehicle."**
> `SELECT DISTINCT ON (vehicle_id) * FROM positions ORDER BY vehicle_id, recorded_at DESC;` with an index on `(vehicle_id, recorded_at DESC)`. Practice window functions too (`ROW_NUMBER() OVER (PARTITION BY ...)`).

**"How comfortable are you with AWS?"**
> I've deployed a containerized back end on AWS with media on S3 and CloudFront at Tai Ora. Most of my infrastructure is Linux, Nginx, systemd and Docker, which I run in production. I haven't run ECS or Fargate myself, but in a mature setup like yours I'd work within the existing pipelines, not reinvent them.

---

## 7. Working style

**"How do you show your work is correct?"**
> I write down what I built, what was unclear, and how I verified it. At Mika I lead the systems handbook, 181 pages covering architecture, triage, the change process and outage postmortems, and our change process requires verifying the actual business result after a deploy, not just that the service is up.

**"Tell me about a production incident."** Use your real story: what broke, how you found out, how you limited impact, the root cause, what you changed. The 1 Dec 2026 outage write up in the handbook may be a good one. Keep server names and internal details out.

---

## 8. Form answers

- **Years of experience:** 6
- **Primary technologies:** TypeScript, React, Next.js, Node.js, tRPC, Zod, Drizzle, Prisma, PostgreSQL, Python, Django, Go, AWS (S3, CloudFront), Docker, MapLibre
- **Technical assessment:** Yes
- **Open to salary negotiation:** Yes

## 9. Before the assessment: close the Fastify gap

Spend a weekend building a small Fastify + TypeScript service: a `/vehicles/:id/positions` API with JSON schema validation (or `fastify-type-provider-zod`), Postgres with Drizzle, a point in polygon geofence check with Turf, and Vitest tests. Push it to GitHub. Then "I've built with Fastify" is true.

## 10. Questions to ask

1. How is the Next Gen platform split into services, and what does the base microservice library give me?
2. How do you store and query high frequency vehicle data: plain Postgres, partitioning, or a time series extension?
3. Which map library do you use, and how many vehicles does one view show at peak?
4. How are geofence rules modelled and evaluated: in the database, in a service, or at ingestion?
5. What does a feature's definition of done look like, including tests and documentation?