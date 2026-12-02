// Resume for Senior Full Stack Engineer (Node.js/TypeScript + React), fleet telematics client via a recruiter. Remote, USD.
// Full-time roles: Mika, Untapped Global, Paperspace. Everything else was part-time contract work.
// No Fastify claim: Node.js back ends are Next.js route handlers, tRPC, Drizzle and Prisma. Geofences are circular (Haversine), not polygons.
module.exports = {
  output: "Fleet_Telematics_Senior_Full_Stack_Engineer.pdf",
  name: "David Clinton Hellen",
  headline: "Senior Full Stack Engineer | TypeScript, React & Node.js | Fleet, Maps & Data Heavy Platforms",
  contact: [
    ["Nairobi, Kenya (Remote)", "+254 701 176 923", "daveclintonn@icloud.com"],
    ["daveclintonn.cc", "github.com/daveclinton", "linkedin.com/in/clintondavid46"],
  ],
  splitJobs: true,
  order: ["summary", "experience", "moreExperience", "skills", "projects", "education"],

  summary:
    "Full stack software engineer with 6 years of experience building data heavy operations platforms, equally across front end and back end. Currently leading engineering for the core operations suite at Mika, supporting retail and logistics teams across Kenya, Uganda, and Rwanda, including fleet telematics, live driver maps, and geofencing. Experienced owning features end to end, from PostgreSQL schema and typed API contracts to complex React dashboards, and validating them with automated tests before release. Supports systems in production including on call rotations. Core stack: TypeScript, React, Next.js, Node.js, tRPC, Zod, Drizzle, PostgreSQL, Python, and AWS.",

  experience: [
    {
      role: "Software Engineer",
      company: "Mika (Ideal Appliances Ltd)",
      place: "Kenya",
      dates: "Oct 2025 to Present",
      bullets: [
        "Lead engineering for the core operations suite supporting retail and logistics teams across Kenya, Uganda, and Rwanda, and remain on call for production support.",
        "Rebuilt the operations console from scratch in React 19, Next.js 16, and TypeScript with TanStack Query and Zod, delivering data heavy tables, filters, property panels, and live dashboards over SAP, inventory, delivery, and aftersales data.",
        "Built the last mile delivery console with MapLibre driver maps, live driver locations, route building and dispatch, loading plans, and a delivery exceptions queue.",
        "Implemented geofencing for dealer visits and warehouse presence, ingesting ENTER, EXIT, and DWELL events idempotently per device, validating location reports server side with Haversine distance rules, and pruning location history under a retention policy.",
        "Built the Wialon telematics to SAP HANA fleet trip sync, processing ~133,000 vehicle trip records on a schedule with run logs and previews before writing.",
        "Built Next.js and TypeScript eWarranty applications on Node.js with Drizzle ORM, Prisma, Zod, Better Auth, and PostgreSQL, keeping types consistent from database schema to UI.",
        "Architected the schema, back end services, and web app for inventory, deliveries, and returns across Kenya and Rwanda, backed by ~1,600 automated tests, barcode verification gates, and duplicate prevention prior to SAP posting.",
        "Designed the platform authorization engine with tenant, role and scope based access control, least privilege provisioning, and an immutable audit trail of every access decision and change.",
        "Implemented a transactional outbox pattern with idempotency keys, exponential backoff retries, dead letter queues, and replay tooling to guarantee reliable delivery of updates to finance and inventory systems.",
        "Built a real time data quality dashboard tracking 14 operational health checks for management, with financial figures gated behind granular permissions.",
        "Lead the engineering systems handbook, a 181 page Docusaurus and React site documenting architecture, 9 servers, triage, change process, and outage postmortems, and run uptime monitoring across 90 monitors with Telegram alerting and an external heartbeat watcher.",
        "Manage production infrastructure on Linux using Nginx, systemd, and Docker Compose, with health checks, automated database backups, and automatic rollbacks on failed deployments.",
      ],
    },
    {
      role: "Frontend Engineer",
      company: "Untapped Global",
      place: "Nairobi, Kenya",
      dates: "May 2022 to May 2024",
      bullets: [
        "Built the corporate website and investor facing dashboards in React and Next.js from Figma designs, allowing investors to track portfolio small business performance.",
        "Integrated third party financial data pipelines and collaborated with back end engineers on data models serving high net worth clients.",
        "Published 3 reusable chart packages for Apache Superset to npm and participated in code reviews across a team of 12 engineers.",
      ],
    },
    {
      role: "Technical Author",
      company: "Paperspace (now DigitalOcean)",
      place: "Remote",
      dates: "Jan 2021 to Feb 2022",
      bullets: [
        "Researched and wrote 6 technical deep dives on PyTorch, computer vision, GPU utilization, mixed precision training, and GPU rendering, complete with reproducible Python code and benchmarks.",
      ],
    },
  ],

  moreExperienceTitle: "Part Time Contract Work",
  moreExperience: [
    {
      role: "Software Engineer (Contract)",
      company: "Tai Ora",
      place: "Remote",
      dates: "Jan 2024 to Sep 2026",
      bullets: [
        "Deployed the containerized back end and admin dashboard on AWS with media on S3 and CloudFront, and integrated multiprovider AI chat across Flutter, Django, and Next.js applications for a rollout across three schools.",
      ],
    },
    {
      role: "Full Stack Engineer (Contract)",
      company: "GiveSuite",
      place: "Remote",
      dates: "Sep 2024 to Jun 2025",
      bullets: [
        "Rebuilt a legacy platform into a modern full stack TypeScript web application, migrating financial records from SAP HANA to PostgreSQL and optimizing batch payment processing for 10,000+ records.",
      ],
    },
    {
      role: "Frontend Developer (Contract)",
      company: "Element Pay",
      place: "Remote",
      dates: "Sep 2024 to Jun 2025",
      bullets: [
        "Built core Next.js and TypeScript interfaces for a stablecoin payments platform, including invoicing, payment collection, cash out flows, and a developer console.",
      ],
    },
    {
      role: "Developer Relations Engineer (Contract)",
      company: "Studio1HQ",
      place: "Remote",
      dates: "May 2024 to Present",
      bullets: [
        "Build TypeScript reference applications with Next.js, tRPC, Zod, TanStack Query, Drizzle, and Prisma over PostgreSQL, testing every API and code sample hands on.",
      ],
    },
  ],

  skills: [
    ["Languages", "TypeScript, JavaScript, SQL, Python, Go, Kotlin"],
    ["Front End", "React 19, Next.js (App Router, Server Components), TanStack Query, Zustand, React Hook Form, Zod, Tailwind CSS, shadcn/ui, Radix UI, Data Heavy Dashboards & Tables, ECharts, Recharts"],
    ["Back End & Data", "Node.js, Next.js Route Handlers & Server Actions, tRPC, REST & OpenAPI, Drizzle ORM, Prisma, PostgreSQL, Schema Design & Migrations, Redis, Django, FastAPI"],
    ["Maps & Fleet", "MapLibre GL, Live Location Tracking, Geofencing (ENTER, EXIT, DWELL), Haversine Distance Rules, Wialon Telematics API, Route Planning & Dispatch"],
    ["Delivery & Infrastructure", "AWS (S3, CloudFront), Docker, GitHub Actions CI/CD, Vercel, Linux, Nginx, Vitest, Playwright, pytest, RBAC, Incident Response & On Call"],
  ],

  projectsTitle: "Selected Projects",
  projects: [
    {
      title: "ICAD Conference Platform",
      stack: "Next.js 16, Expo, TypeScript, Drizzle ORM, Neon PostgreSQL, Better Auth",
      bullets: [
        "Built a TypeScript web API and coordinated Expo mobile app covering conference configuration, paper review, attendees, rooms, invitations, and role management, with location aware features and iOS and Android releases.",
      ],
    },
    {
      title: "Personal Site and Technical Blog",
      stack: "Next.js 16, React 19, TypeScript, Vercel | [daveclintonn.cc](https://www.daveclintonn.cc)",
      bullets: [
        "Built a content driven Next.js App Router site with statically generated routes, on demand revalidation through a secured webhook, a dynamic sitemap, and generated Open Graph images.",
      ],
    },
  ],

  education: [
    "Bachelor of Education (Science), Kenyatta University, Kenya (2015 to 2019)",
    "Introduction to Programming Using Python, Udacity (2020)",
  ],
};
