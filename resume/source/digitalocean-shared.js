// Shared blocks for the December 2026 DigitalOcean outreach resumes.
// Full-time roles: Mika, Untapped Global, Paperspace. Everything else was part-time contract work.
const contact = [
  ["Nairobi, Kenya (UTC+3, Remote)", "+254 701 176 923", "daveclintonn@icloud.com"],
  ["daveclintonn.cc", "github.com/daveclinton", "linkedin.com/in/clintondavid46"],
];

const paperspace = {
  role: "Technical Author",
  company: "Paperspace (now DigitalOcean)",
  place: "Remote",
  dates: "Jan 2021 to Feb 2022",
  bullets: [
    "Researched and published 6 bylined tutorials on PyTorch, computer vision, facial recognition, GPU utilization, mixed precision training, and GPU memory bandwidth, with reproducible Python code in Jupyter.",
    "Benchmarked FP16 and FP32 training on A100 and V100 class GPUs and profiled batch size against GPU memory limits, turning results into hardware and training guidance for Gradient and Core users.",
  ],
};

const untapped = {
  role: "Frontend Engineer",
  company: "Untapped Global",
  place: "Nairobi, Kenya",
  dates: "May 2022 to May 2024",
  bullets: [
    "Built investor facing dashboards in React and Next.js and deployed Apache Superset for self serve reporting over live portfolio data.",
    "Published 3 reusable chart packages for Apache Superset to npm and participated in code reviews across a team of 12 engineers.",
  ],
};

const contracts = (studioBullet) => [
  {
    role: "Developer Relations Engineer (Contract)",
    company: "Studio1HQ",
    place: "Remote",
    dates: "May 2024 to Present",
    bullets: [studioBullet],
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
    role: "Full Stack Engineer (Contract)",
    company: "GiveSuite",
    place: "Remote",
    dates: "Sep 2024 to Jun 2025",
    bullets: [
      "Migrated financial records from SAP HANA to PostgreSQL and optimized batch payment processing for 10,000+ records.",
    ],
  },
  {
    role: "Frontend Developer (Contract)",
    company: "Element Pay",
    place: "Remote",
    dates: "Sep 2024 to Jun 2025",
    bullets: [
      "Built invoicing, payment collection, cash out flows, and a developer console for a stablecoin payments platform.",
    ],
  },
];

const education = [
  "Bachelor of Education (Science), Kenyatta University, Kenya (2015 to 2019)",
  "Introduction to Programming Using Python, Udacity (2020)",
];

module.exports = { contact, paperspace, untapped, contracts, education };
