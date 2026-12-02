// DigitalOcean outreach, December 2026: Developer Advocate or Technical Evangelist for the agentic AI platform
// (Managed Agents, Harness Runtime, Action Gateway). For the product manager on that platform.
// Leads with the agent boundary work at Mika, which mirrors the platform's credential, permission and audit story.
const s = require("../digitalocean-shared");

module.exports = {
  output: "DigitalOcean_AI_Agents_Developer_Advocate.pdf",
  name: "David Clinton Hellen",
  headline: "Developer Advocate, AI Agents | Production Agents with Enforced Boundaries, Former Paperspace Author",
  contact: s.contact,
  splitJobs: true,
  order: ["summary", "experience", "moreExperience", "projects", "writing", "skills", "education"],

  summary:
    "AI engineer and technical writer who builds production agents and explains them to developers. At Mika, leads engineering for the core operations suite and runs a production AI agent over live ERP data, with the boundaries enforced by the platform rather than the prompt: tool calls execute as the signed in user under role based access control, writes go through a propose and approve flow, and every decision lands in an audit trail. Started at Paperspace, now DigitalOcean, publishing PyTorch and GPU tutorials, and writes developer guides on AI infrastructure at Studio1HQ. Has built an MCP server. Core stack: Python, TypeScript, Go, Django, FastAPI, Next.js, PostgreSQL, pgvector, Docker, and the OpenAI and Gemini APIs.",

  experience: [
    {
      role: "Software Engineer",
      company: "Mika (Ideal Appliances Ltd)",
      place: "Kenya",
      dates: "Oct 2025 to Present",
      bullets: [
        "Lead engineering for the core operations suite supporting retail, finance, and logistics teams across Kenya, Uganda, and Rwanda, and remain on call for production support.",
        "Architected and deployed a production AI agent over live SAP and platform data, running every tool call as the signed in user so role based access control applies to the agent exactly as to the person.",
        "Designed a propose and approve pattern for agent writes, storing actions as proposals that a human approves once before expiry, then executing them through existing permission checked API endpoints.",
        "Implemented tool use grounding that sends the model back to the data when it quotes unverified figures, per answer lookup limits, source lines on SAP backed answers, and redaction of internal record identifiers.",
        "Built automated evaluation suites covering permissions, approvals, grounding, and streaming, and support OpenAI and Gemini models behind one provider interface.",
        "Designed the platform authorization engine with tenant, role and scope based access control, least privilege provisioning, and an immutable audit trail of every access decision and change.",
        "Delivered 4 unattended automations into production, including a fleet sync of ~133,000 vehicle trip records, with previews, exception queues, idempotent retries, and alerting.",
        "Own security for the suite, including incident response, IT change control, and operational runbooks for the engineering team.",
      ],
    },
    s.untapped,
    s.paperspace,
  ],

  moreExperienceTitle: "Part Time Contract Work",
  moreExperience: s.contracts(
    "Write developer guides and reference applications on AI agents, inference, serverless AI, and container registries, testing every API and code sample hands on.",
  ),

  projectsTitle: "Selected Projects",
  projects: [
    {
      title: "HANA Enterprise Intelligence",
      stack: "Django, Next.js, SAP HANA, OpenAI",
      bullets: [
        "Built text to SQL analytics that turns plain English questions into validated, read only SQL over approved views, executed through a controlled read only gateway with per tenant encrypted HANA and OpenAI credentials.",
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

  writingTitle: "Selected Writing",
  writing: [
    "[How to maximize GPU utilization by finding the right batch size](https://www.digitalocean.com/community/tutorials/find-optimal-batch-size) (DigitalOcean, originally Paperspace).",
    "[What does an AI engineer actually build?](https://www.daveclintonn.cc/blog/what-does-an-ai-engineer-actually-build) (2026) and 10 more 2026 articles on [my blog](https://www.daveclintonn.cc/blog).",
  ],

  skills: [
    ["AI Systems", "Tool Calling Agents, Agent Boundaries & Least Privilege, Propose and Approve Workflows, Tool Use Grounding, Agent Evaluations, MCP Servers, Hybrid Retrieval (pgvector), Streaming Responses"],
    ["Developer Advocacy", "Tutorials, Reference Applications, Conceptual Guides, API References, Benchmark Write Ups, Code Samples"],
    ["Languages", "Python, TypeScript, Go, SQL, Bash"],
    ["Back End & Data", "Django, FastAPI, Next.js, React, PostgreSQL, Redis, Transactional Outbox, Idempotency & Replay"],
    ["Security & Infrastructure", "RBAC, Audit Trails, Credential Encryption, Linux, Docker, Nginx, systemd, AWS, GitHub Actions, Incident Response & On Call"],
  ],

  education: s.education,
};
