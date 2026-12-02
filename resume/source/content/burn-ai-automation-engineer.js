// Resume for BURN, AI & Automation Engineer, Data & Analytics. Nairobi, full time.
// Full-time roles: Mika, Untapped Global, Paperspace. Everything else was part-time contract work.
// Modelled on warp-software-engineer-product.js. No Airflow claim: Mika jobs run on Django Q2 schedules.
module.exports = {
  output: "Burn_AI_Automation_Engineer.pdf",
  name: "David Clinton Hellen",
  headline: "AI & Automation Engineer | AI Agents, Workflow Automation & Production Data Integrations",
  contact: [
    ["Nairobi, Kenya", "+254 701 176 923", "daveclintonn@icloud.com"],
    ["daveclintonn.cc", "github.com/daveclinton", "linkedin.com/in/clintondavid46"],
  ],
  splitJobs: true,
  order: ["summary", "experience", "moreExperience", "skills", "projects", "education"],

  summary:
    "Software engineer with 6 years of experience building automation, AI agents, and data integrations for operations teams. Currently leading engineering for the core operations suite at Mika, supporting retail and logistics teams across Kenya, Uganda, and Rwanda. Experienced taking automations from process analysis to production, with guardrails, audit trails, monitoring, and human review built in, and choosing conventional automation over AI where it is the simpler fit. Supports systems in production including on call rotations and writes the runbooks and documentation that keep them maintainable. Core stack: Python and SQL with Django, FastAPI, PostgreSQL, Go, TypeScript, and the OpenAI and Gemini APIs.",

  experience: [
    {
      role: "Software Engineer",
      company: "Mika (Ideal Appliances Ltd)",
      place: "Kenya",
      dates: "Oct 2025 to Present",
      bullets: [
        "Built and deployed a production AI agent that queries live company data through tool calling, enforcing role based access control and human in the loop approval before any record is modified.",
        "Implemented tool use grounding, per answer lookup limits, and automated evaluation suites covering permissions, approvals, and grounding, so every figure the agent reports is verified against live data.",
        "Designed agent auditability with proposed actions that execute only through existing permission checked API endpoints, plus source lines stating what was counted and when.",
        "Automated intercompany order entry, vehicle trip logging across ~133,000 trip records, and loyalty point invoice reconciliation, cutting roughly 20 minutes of manual data entry per order.",
        "Engineered scheduled automation jobs with run logs, pre save previews, concurrency locks, missed run suppression, and exception queues that route unusual cases to human review.",
        "Designed the platform authorization engine with tenant, role and scope based access control, least privilege provisioning, and an immutable audit trail of every access decision and change, and handle security incidents for the operations suite.",
        "Implemented a transactional outbox pattern with idempotency keys, exponential backoff retries, dead letter queues, and replay tooling to guarantee reliable delivery of updates to SAP finance and inventory systems.",
        "Audited ~30,000 repair and warranty records against accounting and stock ledgers in SQL, uncovering and documenting 17 systemic discrepancies for the finance team.",
        "Built a real time data quality dashboard tracking 14 operational health checks for management, with financial figures gated behind granular permissions.",
        "Architected the schema, back end services, and web app for inventory, deliveries, and returns across Kenya and Rwanda, backed by ~1,600 automated tests and validation gates prior to SAP posting.",
        "Inherited legacy shop sales and repair applications, migrating code into version control, stripping hardcoded credentials, and writing operational runbooks for the engineering team.",
        "Manage production infrastructure on Linux using Nginx, systemd, and Docker Compose, with structured logging, health checks, automated database backups, and automatic rollbacks on failed deployments.",
      ],
    },
    {
      role: "Frontend Engineer",
      company: "Untapped Global",
      place: "Nairobi, Kenya",
      dates: "May 2022 to May 2024",
      bullets: [
        "Deployed and customized Apache Superset to give investment and operations teams self serve BI reporting over live data.",
        "Integrated third party financial data pipelines and collaborated with back end engineers on data models behind investor dashboards in React and Next.js.",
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
        "Migrated financial records from SAP HANA to PostgreSQL and optimized batch payment processing for 10,000+ records.",
      ],
    },
    {
      role: "Software Engineer (Contract)",
      company: "Tai Ora",
      place: "Remote",
      dates: "Jan 2024 to Sep 2026",
      bullets: [
        "Integrated multiprovider LLM chat across Flutter, Django, and Next.js applications, deploying the back end on AWS and supporting a production rollout across three schools.",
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
    ["Languages", "Python, SQL, Go, TypeScript, Kotlin, Bash"],
    ["AI Systems", "LLM Tool Calling Agents (OpenAI, Gemini), Agentic Workflows, MCP Servers, Human in the Loop Approval, Guardrails & Tool Use Grounding, Agent Evaluations, Retrieval with PostgreSQL Full Text Search & pgvector"],
    ["Automation & Integration", "REST APIs, Webhooks, Scheduled Jobs (Django Q2), Transactional Outbox, Idempotency, Retries & Replay, Dead Letter Queues, SAP Business One Service Layer, SAP HANA, MSSQL"],
    ["Back End & Data", "Django, Django REST Framework, FastAPI, Pydantic, PostgreSQL, Redis, Schema Design & Migrations, Data Reconciliation, Apache Superset, BI Dashboards"],
    ["Reliability & Infrastructure", "Structured Logging, Health Checks, Audit Logs, RBAC, Credential Encryption, Linux, Nginx, systemd, Docker Compose, AWS, GitHub Actions, pytest, Security Incident Response, IT Change Control, On Call, Runbooks"],
  ],

  projectsTitle: "Selected Projects",
  projects: [
    {
      title: "HANA Enterprise Intelligence",
      stack: "Django, Next.js, SAP HANA, OpenAI",
      bullets: [
        "Built a natural language BI tool that translates plain English questions into validated, read only SQL over approved schemas, returning tables and charts with per tenant encrypted credentials.",
      ],
    },
    {
      title: "Portfolio AI Assistant",
      stack: "Go, Django, PostgreSQL, pgvector, Docker | [Live Demo](https://www.daveclintonn.cc/ask-ai)",
      bullets: [
        "Built a hybrid search (keyword + semantic) assistant and benchmarked it against a fixed evaluation set, identifying and resolving 5 false negative refusal edge cases.",
      ],
    },
  ],

  education: [
    "Bachelor of Education (Science), Kenyatta University, Kenya (2015 to 2019)",
    "Introduction to Programming Using Python, Udacity (2020)",
  ],
};
