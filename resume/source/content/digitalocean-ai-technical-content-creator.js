// DigitalOcean outreach, December 2026: AI technical content (Developer Relations, technical writing team).
// For the former Paperspace editors. Leads with writing, then the production AI work behind it.
const s = require("../digitalocean-shared");

module.exports = {
  output: "DigitalOcean_AI_Technical_Content_Creator.pdf",
  name: "David Clinton Hellen",
  headline: "AI Technical Content Creator | Former Paperspace Author, Production AI Agents, GPUs and Inference",
  contact: s.contact,
  splitJobs: true,
  order: ["summary", "writing", "experience", "moreExperience", "skills", "education"],

  summary:
    "Technical writer and AI engineer who started at Paperspace, publishing bylined PyTorch and GPU benchmarking tutorials that now live on the DigitalOcean community site. Has since spent 6 years shipping production software and now leads engineering for the core operations suite at Mika, including a production AI agent with permission scoped tool calling, human approval for writes, and automated evaluations. Writes developer tutorials and reference applications on AI, cloud infrastructure, and developer tooling at Studio1HQ, testing every API and code sample hands on. Core stack: Python, TypeScript, Go, PyTorch, Django, FastAPI, Next.js, PostgreSQL, pgvector, Docker, and the OpenAI and Gemini APIs.",

  writingTitle: "Selected Writing",
  writing: [
    "[How to maximize GPU utilization by finding the right batch size](https://www.digitalocean.com/community/tutorials/find-optimal-batch-size) (DigitalOcean, originally Paperspace): profiling, GPU memory limits, and multi GPU tradeoffs.",
    "[Benchmarking GPUs for Mixed Precision Training with Deep Learning](https://blog.paperspace.com/mixed-precision-training-benchmark/) (Paperspace): FP16 and FP32 performance on A100 and V100 class GPUs.",
    "[Computing GPU memory bandwidth with Deep Learning Benchmarks](https://blog.paperspace.com/understanding-memory-bandwidth-benchmarks/) (Paperspace): GDDR memory and theoretical versus measured bandwidth.",
    "[What does an AI engineer actually build?](https://www.daveclintonn.cc/blog/what-does-an-ai-engineer-actually-build) (2026): the design decisions behind an AI application.",
    "[Who will run all these tiny apps?](https://www.daveclintonn.cc/blog/who-will-run-all-these-tiny-apps) (2026): hosting and operating the wave of AI built tools.",
    "Published 11 articles on [my blog](https://www.daveclintonn.cc/blog) in 2026 on AI, engineering, and building products.",
  ],

  experience: [
    {
      role: "Software Engineer",
      company: "Mika (Ideal Appliances Ltd)",
      place: "Kenya",
      dates: "Oct 2025 to Present",
      bullets: [
        "Lead engineering for the core operations suite supporting retail, finance, and logistics teams across Kenya, Uganda, and Rwanda, and remain on call for production support.",
        "Architected and deployed a production AI agent over live SAP and platform data, running every tool call as the signed in user so role based access control applies to the agent exactly as to the person.",
        "Designed a propose and approve pattern for agent writes, with proposals approved once before expiry, executed through permission checked endpoints, and recorded in a full audit trail.",
        "Built automated evaluation suites covering permissions, approvals, grounding, and streaming across OpenAI and Gemini models behind one provider interface.",
        "Lead the engineering systems handbook, a 181 page Docusaurus site covering architecture, triage, runbooks, and outage postmortems.",
      ],
    },
    s.untapped,
    s.paperspace,
  ],

  moreExperienceTitle: "Part Time Contract Work",
  moreExperience: s.contracts(
    "Write tutorials, conceptual guides, API references, and reference applications for AI cloud, inference, and developer tooling clients, testing every API and code sample hands on and publishing through GitBook, Docusaurus, and Git based review.",
  ),

  skills: [
    ["Content", "Tutorials, Conceptual Guides, API References, Benchmark Write Ups, Reference Applications, Code Samples, Technical Editing"],
    ["AI Systems", "Tool Calling Agents, Agent Evaluations, MCP Servers, Hybrid Retrieval (PostgreSQL Full Text Search & pgvector), Streaming Responses, OpenAI and Gemini APIs"],
    ["Machine Learning", "PyTorch, TensorFlow & Keras, Computer Vision, Mixed Precision Training, GPU Profiling & Benchmarking, CUDA, Jupyter"],
    ["Languages", "Python, TypeScript, Go, SQL, Bash"],
    ["Infrastructure", "Linux, Docker, Nginx, systemd, AWS, Vercel, GitHub Actions, PostgreSQL, Uptime Monitoring"],
  ],

  education: s.education,
};
