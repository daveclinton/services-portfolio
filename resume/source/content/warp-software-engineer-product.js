// Resume for Warp, Software Engineer, Product. New York, on-site.
// Full-time roles: Mika, Untapped Global, Paperspace. Everything else was part-time contract work.
// Wording is the user's own: keep it verbatim.
module.exports = {
  output: "Warp_Software_Engineer_Product.pdf",
  name: "David Clinton Hellen",
  headline: "Software Engineer, Product | Full Stack Applications, AI Agents & Reliable Back End Systems",
  contact: [
    ["Nairobi, Kenya (Open to Relocating to New York)", "+254 701 176 923", "daveclintonn@icloud.com"],
    ["daveclintonn.cc", "github.com/daveclinton", "linkedin.com/in/clintondavid46"],
  ],
  splitJobs: true,
  order: ["summary", "experience", "moreExperience", "skills", "projects", "education"],

  summary:
    "Full stack software engineer with 6 years of experience building internal operations platforms and customer facing products. Currently leading engineering for the core operations suite at Mika, supporting retail and logistics teams across Kenya, Uganda, and Rwanda. Experienced owning features end to end, from database schema design and distributed back end services to web and Android clients, including production AI agents and workflow automations. Accustomed to working directly with end users to translate operational bottlenecks into software, and supporting systems in production including on call rotations. Core stack: TypeScript, Kotlin, Go, and Python with Next.js, React, Django, FastAPI, and PostgreSQL.",

  experience: [
    {
      role: "Software Engineer",
      company: "Mika (Ideal Appliances Ltd)",
      place: "Kenya",
      dates: "Oct 2025 to Present",
      bullets: [
        "Built and deployed a production AI agent that queries live company data, enforcing role based access controls and human in the loop approval before modifying records.",
        "Implemented strict tool use grounding and automated evaluation suites so the agent verifies every figure against live data rather than hallucinating values.",
        "Automated intercompany order entry and vehicle trip logging, cutting roughly 20 minutes of manual data entry per order while adding audit logs, pre save previews, and exception queues for human review.",
        "Architected the schema, back end services, and web app for inventory, deliveries, and returns across Kenya and Rwanda, backed by ~1,600 automated tests, barcode verification gates, and duplicate prevention prior to SAP posting.",
        "Implemented a transactional outbox pattern with idempotency keys, exponential backoff retries, dead letter queues, and replay tooling to guarantee reliable, exactly once delivery updates to finance and inventory systems.",
        "Audited ~30,000 repair and warranty records against accounting and stock ledgers, uncovering and documenting 17 systemic discrepancies for the finance team.",
        "Built a real time data quality dashboard tracking 14 operational health checks for management, with financial figures gated behind granular permissions.",
        "Developed a native Kotlin Android app enabling retail staff to register customer warranties and automatically generate corresponding sales and delivery records.",
        "Inherited legacy shop sales and repair applications, migrating code into version control, stripping hardcoded credentials, and writing operational runbooks for the engineering team.",
        "Manage production infrastructure on Linux using Nginx, systemd, and Docker Compose, complete with health checks, automated database backups, and automatic rollbacks on failed deployments.",
      ],
    },
    {
      role: "Frontend Engineer",
      company: "Untapped Global",
      place: "Nairobi, Kenya",
      dates: "May 2022 to May 2024",
      bullets: [
        "Built the corporate website and investor facing dashboards in React and Next.js from Figma designs, allowing investors to track portfolio small business performance.",
        "Deployed and customized Apache Superset to give investment and operations teams self serve reporting over live data.",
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
      role: "Full Stack Engineer (Contract)",
      company: "GiveSuite",
      place: "Remote",
      dates: "Sep 2024 to Jun 2025",
      bullets: [
        "Rebuilt a legacy platform into a modern full stack web application, migrating financial records from SAP HANA to PostgreSQL and optimizing batch payment processing for 10,000+ records.",
      ],
    },
    {
      role: "Frontend Developer (Contract)",
      company: "Element Pay",
      place: "Remote",
      dates: "Sep 2024 to Jun 2025",
      bullets: [
        "Built core web interfaces for a stablecoin payments platform, including invoicing, payment collection, cash out flows, and a developer console.",
      ],
    },
    {
      role: "Software Engineer (Contract)",
      company: "Tai Ora",
      place: "Remote",
      dates: "Jan 2024 to Sep 2026",
      bullets: [
        "Integrated multiprovider AI chat across Flutter, Django, and Next.js applications, deploying the back end on AWS and supporting a production rollout across three schools.",
      ],
    },
    {
      role: "Developer Relations Engineer (Contract)",
      company: "Studio1HQ",
      place: "Remote",
      dates: "May 2024 to Present",
      bullets: [
        "Author technical guides and reference applications demonstrating practical workflows across AI, cloud infrastructure, and developer tooling.",
      ],
    },
  ],

  skills: [
    ["Languages", "TypeScript, Python, Kotlin, Go, SQL, Rust"],
    ["Front End", "React, Next.js, Tailwind CSS, TanStack Query, shadcn/ui, Data Visualization & Dashboards, Figma to Production"],
    ["Back End & Data", "Django, Django REST Framework, FastAPI, Pydantic, PostgreSQL, Redis, Schema Design & Migrations, Transactional Outbox, Idempotency & Replay Patterns, SAP HANA"],
    ["AI Systems", "Tool Calling Agents (OpenAI, Gemini), MCP Servers, Human in the Loop Workflows, Permission Scoped Retrieval, PostgreSQL Full Text Search & `pgvector`, Agent Evaluations"],
    ["Security & Infrastructure", "RBAC, Multitenant Isolation, Credential Encryption, Linux, Nginx, systemd, Docker, Docker Compose, AWS, Vercel, GitHub Actions, Incident Response & On Call"],
  ],

  projectsTitle: "Selected Projects",
  projects: [
    {
      title: "HANA Enterprise Intelligence",
      stack: "Django, Next.js, SAP HANA, OpenAI",
      bullets: [
        "Built a natural language business intelligence tool that translates plain English questions into validated, read only SQL queries, returning tables and charts with per tenant encrypted credentials.",
      ],
    },
    {
      title: "Portfolio AI Assistant",
      stack: "Go, Django, PostgreSQL, pgvector, Docker | [Live Demo](https://www.daveclintonn.cc/ask-ai)",
      bullets: [
        "Built a hybrid search (keyword + semantic) portfolio assistant and benchmarked it against a fixed evaluation set, identifying and resolving 5 false negative refusal edge cases.",
      ],
    },
  ],

  education: [
    "Bachelor of Education (Science), Kenyatta University, Kenya (2015 to 2019)",
    "Introduction to Programming Using Python, Udacity (2020)",
  ],
};
