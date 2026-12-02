// Resume for Pwani Oil Group, Senior Executive, Automation (RPA Developer). Kikambala, on site. Deadline was 1 Dec 2026.
// Full-time roles: Mika, Untapped Global, Paperspace. Everything else was part-time contract work.
// No UiPath, Power Automate or RPA certification claims: automation at Mika is code based (Python, Go, SAP Service Layer).
// eTIMS, M-Pesa and bank notification integrations live in inherited systems: "maintain", never "built".
module.exports = {
  output: "Pwani_Senior_Executive_Automation_RPA_Developer.pdf",
  name: "David Clinton Hellen",
  headline: "Automation Engineer | Process Automation, ERP & Finance Integrations, Unattended Bots",
  contact: [
    ["Nairobi, Kenya (Open to Relocating to Kikambala)", "+254 701 176 923", "daveclintonn@icloud.com"],
    ["daveclintonn.cc", "github.com/daveclinton", "linkedin.com/in/clintondavid46"],
  ],
  splitJobs: true,
  order: ["summary", "experience", "moreExperience", "skills", "projects", "education"],

  summary:
    "Automation and software engineer with 6 years of experience, currently leading engineering for the core operations suite at Mika, a multi company appliance group operating across Kenya, Uganda, and Rwanda. Delivers unattended automations into production across finance, sales, supply chain, and warehouse processes, integrated with SAP Business One, SAP HANA, KRA eTIMS, M-Pesa, bank notifications, CSV reports, email, and SMS. Builds every automation with run logs, previews, exception queues, monitoring, and documentation, and tracks the time and errors it saves. Supports systems in production including on call rotations and trains users on new workflows. Core stack: Python, SQL, Go, TypeScript, Django, PostgreSQL, SAP Service Layer, and the OpenAI API.",

  experience: [
    {
      role: "Software Engineer",
      company: "Mika (Ideal Appliances Ltd)",
      place: "Kenya",
      dates: "Oct 2025 to Present",
      bullets: [
        "Lead engineering for the core operations suite supporting retail, finance, and logistics teams across five group companies in Kenya, Uganda, and Rwanda, and remain on call for production support.",
        "Delivered 4 unattended, scheduled automations into production: intercompany sales orders between group companies, a second intercompany order flow to MIKA DMCC, fleet mileage sync from Wialon to SAP, and reconciliation of invoices paid with loyalty points.",
        "Cut roughly 20 minutes of manual data entry per intercompany order and automated logging of ~133,000 vehicle trip records into SAP.",
        "Engineered the automation platform with per run logs, dry run previews, stop and resume, stalled run detection, one run at a time per company, and email alerts when SAP rejects a document.",
        "Replaced manual SAP entry in the warehouse by posting delivery notes, goods issues, and goods receipts to SAP Business One automatically after staff scan the source documents, backed by ~1,600 automated tests and duplicate prevention.",
        "Maintain inherited showroom and field sales integrations with KRA eTIMS invoice fiscalisation, Rwanda RRA VSDC, M-Pesa Daraja payments, and NCBA bank payment notifications.",
        "Audited ~30,000 repair and warranty records against accounting and stock ledgers in SQL, uncovering and documenting 17 systemic discrepancies for the finance team.",
        "Built and deployed a production AI agent that queries live SAP data, enforcing role based access control and human in the loop approval before any record is modified.",
        "Designed the platform authorization engine with role and scope based access control, least privilege provisioning, and an immutable audit trail of every access decision and change.",
        "Built an IT change request workflow with head of department and IT approval, sign off, and a recorded history of every step, plus per application training sign off checklists for staff.",
        "Lead the engineering systems handbook, a 181 page site documenting architecture, triage, change process, and outage postmortems, and run uptime monitoring across 90 monitors with Telegram alerting.",
        "Inherited legacy shop sales and repair applications, migrating code into version control, stripping hardcoded credentials, and writing operational runbooks for the engineering team.",
      ],
    },
    {
      role: "Frontend Engineer",
      company: "Untapped Global",
      place: "Nairobi, Kenya",
      dates: "May 2022 to May 2024",
      bullets: [
        "Deployed and customized Apache Superset to give investment and operations teams self serve reporting over live data, replacing manually prepared reports.",
        "Integrated third party financial data pipelines and built investor dashboards in React and Next.js across a team of 12 engineers.",
      ],
    },
    {
      role: "Technical Author",
      company: "Paperspace (now DigitalOcean)",
      place: "Remote",
      dates: "Jan 2021 to Feb 2022",
      bullets: [
        "Researched and wrote 6 technical deep dives on PyTorch, computer vision, GPU utilization, and mixed precision training, with reproducible Python code and benchmarks.",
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
        "Integrated multiprovider AI chat across Flutter, Django, and Next.js applications, deploying the back end on AWS for a rollout across three schools.",
      ],
    },
    {
      role: "Frontend Developer (Contract)",
      company: "Element Pay",
      place: "Remote",
      dates: "Sep 2024 to Jun 2025",
      bullets: [
        "Built web interfaces for a stablecoin payments platform, including invoicing, payment collection, and cash out flows.",
      ],
    },
    {
      role: "Developer Relations Engineer (Contract)",
      company: "Studio1HQ",
      place: "Remote",
      dates: "May 2024 to Present",
      bullets: [
        "Author technical guides and reference applications across AI, cloud infrastructure, and developer tooling.",
      ],
    },
  ],

  skills: [
    ["Process Automation", "Unattended Scheduled Bots, Process Analysis, Dry Run Previews, Exception Queues & Human Review, Reconciliation, Run Logging & Alerting, Automation Documentation & Runbooks"],
    ["ERP & Finance Systems", "SAP Business One (Service Layer), SAP HANA, MSSQL, Sales Orders, Delivery Notes, Goods Issues & Receipts, Invoice Reconciliation"],
    ["Integrations", "KRA eTIMS, RRA VSDC, M-Pesa Daraja, NCBA Bank Notifications, Wialon Telematics, Email (SendGrid), SMS (Africa's Talking), WhatsApp, REST APIs, Webhooks"],
    ["Languages & Platforms", "Python, SQL, Go, TypeScript, Bash, Django, Django Q2, FastAPI, PostgreSQL, Redis, OpenAI & Gemini APIs"],
    ["Governance & Operations", "RBAC, Audit Trails, Least Privilege Access, IT Change Control, Credential Management, Uptime Monitoring, Linux, Nginx, systemd, Docker, GitHub Actions, Incident Response & On Call"],
  ],

  projectsTitle: "Selected Projects",
  projects: [
    {
      title: "HANA Enterprise Intelligence",
      stack: "Django, Next.js, SAP HANA, OpenAI",
      bullets: [
        "Built a natural language reporting tool that turns plain English questions into validated, read only SQL over approved SAP HANA schemas, returning tables and charts.",
      ],
    },
  ],

  education: [
    "Bachelor of Education (Science), Kenyatta University, Kenya (2015 to 2019)",
    "Introduction to Programming Using Python, Udacity (2020)",
  ],
};
