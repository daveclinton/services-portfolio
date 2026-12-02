// DigitalOcean outreach, December 2026: Software Engineer on the AI platform (agents, inference, serverless AI).
// Engineering first version for referrals into product engineering teams.
const s = require("../digitalocean-shared");

module.exports = {
  output: "DigitalOcean_AI_Platform_Software_Engineer.pdf",
  name: "David Clinton Hellen",
  headline: "Software Engineer, AI Platform | Production Agents, Reliable Back End Systems, Former Paperspace",
  contact: s.contact,
  splitJobs: true,
  order: ["summary", "experience", "moreExperience", "skills", "projects", "education"],

  summary:
    "Software engineer with 6 years of experience shipping production systems, currently leading engineering for the core operations suite at Mika, a multi company group across Kenya, Uganda, and Rwanda. Designed and runs a production AI agent over live ERP data with permission scoped tool calling, human in the loop approval, and automated evaluations, and builds the reliability layer around it: authorization, audit trails, idempotent automations, monitoring, and on call support. Started at Paperspace, now DigitalOcean, benchmarking deep learning workloads on cloud GPUs. Core stack: Python, Go, TypeScript, Django, FastAPI, Next.js, PostgreSQL, Redis, Docker, and the OpenAI and Gemini APIs.",

  experience: [
    {
      role: "Software Engineer",
      company: "Mika (Ideal Appliances Ltd)",
      place: "Kenya",
      dates: "Oct 2025 to Present",
      bullets: [
        "Lead engineering for the core operations suite supporting retail, finance, and logistics teams across Kenya, Uganda, and Rwanda, and remain on call for production support.",
        "Architected and deployed a production AI agent over live SAP and platform data, running every tool call as the signed in user so role based access control applies to the agent exactly as to the person.",
        "Designed a propose and approve pattern for agent writes, executing approved actions through existing permission checked API endpoints with a full audit trail.",
        "Built automated evaluation suites covering permissions, approvals, grounding, and streaming, and support OpenAI and Gemini models behind one provider interface with streamed table, chart, form, and map responses.",
        "Implemented a transactional outbox with idempotency keys, exponential backoff retries, dead letter queues, and replay tooling for reliable delivery to SAP finance and inventory systems.",
        "Delivered 4 unattended automations into production, including intercompany order entry that cut roughly 20 minutes of manual work per order and a fleet sync of ~133,000 vehicle trip records.",
        "Designed the platform authorization engine with tenant, role and scope based access control, least privilege provisioning, and an immutable audit trail of every access decision and change.",
        "Deploy and run Python and Go services on Linux with Docker Compose, Nginx, and systemd, and run uptime monitoring across 90 monitors with Telegram alerting.",
        "Lead the engineering systems handbook, a 181 page site covering architecture, triage, runbooks, and outage postmortems.",
      ],
    },
    s.untapped,
    s.paperspace,
  ],

  moreExperienceTitle: "Part Time Contract Work",
  moreExperience: s.contracts(
    "Build reference applications and write developer guides on AI agents, inference, and cloud infrastructure, testing every API and code sample hands on.",
  ),

  skills: [
    ["Languages", "Python, Go, TypeScript, SQL, Bash, Kotlin"],
    ["Back End & Data", "Django, Django REST Framework, FastAPI, Next.js, React, PostgreSQL, Redis, SAP HANA, Transactional Outbox, Idempotency & Replay"],
    ["AI Systems", "Tool Calling Agents, Propose and Approve Workflows, Tool Use Grounding, Agent Evaluations, MCP Servers, Hybrid Retrieval (pgvector), Text to SQL with Validation"],
    ["Machine Learning", "PyTorch, Mixed Precision Training, GPU Profiling & Benchmarking, CUDA"],
    ["Security & Infrastructure", "RBAC, Multitenant Isolation, Audit Trails, Linux, Docker, Nginx, systemd, AWS, GitHub Actions, Uptime Monitoring, Incident Response & On Call"],
  ],

  projectsTitle: "Selected Projects",
  projects: [
    {
      title: "HANA Enterprise Intelligence",
      stack: "Django, Next.js, SAP HANA, OpenAI",
      bullets: [
        "Built text to SQL analytics that turns plain English questions into validated, read only SQL over approved views, executed through a controlled gateway with per tenant encrypted credentials.",
      ],
    },
    {
      title: "Portfolio AI Assistant",
      stack: "Go, Django, PostgreSQL, pgvector, Docker | [Live Demo](https://www.daveclintonn.cc/ask-ai)",
      bullets: [
        "Built a hybrid search assistant and benchmarked it against a fixed evaluation set, resolving 5 false negative refusal edge cases.",
      ],
    },
  ],

  education: s.education,
};
