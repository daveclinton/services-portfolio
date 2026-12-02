// Resume for A.Team, Senior Independent AI Engineer / Architect. Remote contract network.
// Full-time roles: Mika, Untapped Global, Paperspace. Everything else was part-time contract work.
// Posting lists Americas, Europe or Israel: contact line states the Europe overlap from Nairobi (UTC+3).
module.exports = {
  output: "ATeam_Senior_AI_Engineer_Architect.pdf",
  name: "David Clinton Hellen",
  headline: "Senior AI Engineer | Production Agents, Retrieval & Evaluation, Enterprise AI Deployments",
  contact: [
    ["Nairobi, Kenya (UTC+3, Remote, Full Overlap with European Hours)", "+254 701 176 923", "daveclintonn@icloud.com"],
    ["daveclintonn.cc", "github.com/daveclinton", "linkedin.com/in/clintondavid46"],
  ],
  splitJobs: true,
  order: ["summary", "experience", "moreExperience", "skills", "projects", "education"],

  summary:
    "AI engineer with 6 years of experience shipping production systems, currently leading engineering for the core operations suite at Mika, a multi company group across Kenya, Uganda, and Rwanda. Designed and runs a production AI agent over live ERP data with permission scoped tool calling, human in the loop approval, tool use grounding, and automated evaluations. Builds the reliability layer around AI: authorization, audit trails, idempotent automations, monitoring, and on call support. Background in applied deep learning, with published PyTorch and GPU benchmarking work. Works directly with operations and finance leaders and with founders as an independent contractor. Core stack: Python, TypeScript, Go, Django, FastAPI, Next.js, PostgreSQL, pgvector, and the OpenAI and Gemini APIs.",

  experience: [
    {
      role: "Software Engineer",
      company: "Mika (Ideal Appliances Ltd)",
      place: "Kenya",
      dates: "Oct 2025 to Present",
      bullets: [
        "Lead engineering for the core operations suite supporting retail, finance, and logistics teams across Kenya, Uganda, and Rwanda, and remain on call for production support.",
        "Architected and deployed a production AI agent over live SAP and platform data, running every tool call as the signed in user so role based access control applies to the agent exactly as to the person.",
        "Designed a propose and approve pattern for agent writes: actions are stored as proposals, approved once before expiry, and executed through existing permission checked API endpoints, keeping a full audit trail.",
        "Implemented tool use grounding that sends the model back to the data when it quotes unverified figures, per answer lookup limits, source lines on every SAP backed answer, and redaction of internal record identifiers.",
        "Built automated evaluation suites covering permissions, approvals, grounding, and streaming, and support OpenAI and Gemini models behind one provider interface with streamed table, chart, form, and map responses.",
        "Delivered 4 unattended automations into production, including intercompany order entry that cut roughly 20 minutes of manual work per order and a fleet sync of ~133,000 vehicle trip records, with previews, exception queues, and alerting.",
        "Designed the platform authorization engine with tenant, role and scope based access control, least privilege provisioning, and an immutable audit trail of every access decision and change.",
        "Implemented a transactional outbox with idempotency keys, exponential backoff retries, dead letter queues, and replay tooling for reliable delivery to SAP finance and inventory systems.",
        "Audited ~30,000 repair and warranty records against accounting and stock ledgers, uncovering and documenting 17 systemic discrepancies for the finance team.",
        "Lead the engineering systems handbook, a 181 page site covering architecture, triage, and outage postmortems, and run uptime monitoring across 90 monitors with Telegram alerting.",
      ],
    },
    {
      role: "Frontend Engineer",
      company: "Untapped Global",
      place: "Nairobi, Kenya",
      dates: "May 2022 to May 2024",
      bullets: [
        "Built investor facing dashboards in React and Next.js and deployed Apache Superset for self serve reporting over live portfolio data.",
        "Published 3 reusable chart packages for Apache Superset to npm and participated in code reviews across a team of 12 engineers.",
      ],
    },
    {
      role: "Technical Author",
      company: "Paperspace (now DigitalOcean)",
      place: "Remote",
      dates: "Jan 2021 to Feb 2022",
      bullets: [
        "Researched and wrote 6 technical deep dives on PyTorch, computer vision, facial recognition, GPU utilization, mixed precision training, and GPU memory bandwidth, with reproducible Python code and benchmarks on A100 and V100 class GPUs.",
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
        "Integrated multiprovider LLM chat across Flutter, Django, and Next.js applications, deploying the back end on AWS and supporting a production rollout across three schools.",
      ],
    },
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
      role: "Developer Relations Engineer (Contract)",
      company: "Studio1HQ",
      place: "Remote",
      dates: "May 2024 to Present",
      bullets: [
        "Author technical guides and reference applications on AI, cloud infrastructure, and developer tooling, testing every API and code sample hands on.",
      ],
    },
  ],

  skills: [
    ["AI Systems", "Tool Calling Agents (OpenAI, Gemini), Agent Orchestration, Propose and Approve Workflows, Tool Use Grounding, Agent Evaluations, MCP Servers, Hybrid Retrieval (PostgreSQL Full Text Search & pgvector), Text to SQL with Validation, Streaming Responses"],
    ["Machine Learning", "PyTorch, Computer Vision, Mixed Precision Training, GPU Profiling & Benchmarking, CUDA, Jupyter, NumPy"],
    ["Languages", "Python, TypeScript, Go, SQL, Kotlin"],
    ["Back End & Data", "Django, Django REST Framework, FastAPI, Next.js, React, PostgreSQL, Redis, SAP HANA, SAP Business One, Transactional Outbox, Idempotency & Replay"],
    ["Security & Infrastructure", "RBAC, Multitenant Isolation, Audit Trails, Credential Encryption, Linux, Nginx, systemd, Docker, AWS, GitHub Actions, Uptime Monitoring, Incident Response & On Call"],
  ],

  projectsTitle: "Selected Projects",
  projects: [
    {
      title: "HANA Enterprise Intelligence",
      stack: "Django, Next.js, SAP HANA, OpenAI",
      bullets: [
        "Built enterprise text to SQL analytics that turns plain English questions into validated, read only SQL over approved SAP HANA schemas, returning tables and charts with per tenant encrypted credentials.",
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
