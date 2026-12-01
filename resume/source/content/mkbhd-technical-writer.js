// Resume for MKBHD, Technical Writer (testing and benchmarking methodology). On site, New Jersey.
// Full-time roles: Mika, Untapped Global, Paperspace. Everything else was part-time contract work.
// Leads with the live Paperspace benchmark articles, the user's strongest publications.
module.exports = {
  output: "MKBHD_Technical_Writer.pdf",
  name: "David Clinton Hellen",
  headline: "Technical Writer | Hardware Benchmarking, Testing Methodology & Software Engineering",
  contact: [
    ["Nairobi, Kenya (Open to Relocating to New Jersey)", "+254 701 176 923", "daveclintonn@icloud.com"],
    ["daveclintonn.cc", "github.com/daveclinton", "linkedin.com/in/clintondavid46"],
  ],
  splitJobs: true,
  order: ["summary", "writing", "experience", "moreExperience", "skills", "education"],

  summary:
    "Technical writer and software engineer with 6 years of experience, whose published work centers on designing hardware benchmarks, running them on real devices, and turning raw results into clear buying and configuration guidance. Authored bylined GPU benchmarking articles for Paperspace (now DigitalOcean) covering mixed precision throughput, memory bandwidth, batch size utilization, and GPU rendering, all still live. Currently leads engineering for the core operations suite at Mika, shipping Android apps, web platforms, and Linux infrastructure, which brings the tooling skills to build a repeatable, scripted test suite rather than one off measurements. Core stack: Python, TypeScript, Kotlin, Go, PyTorch, Linux, Docker.",

  writingTitle: "Published Benchmarking Work (Paperspace, now DigitalOcean)",
  writing: [
    "[Benchmarking GPUs for Mixed Precision Training with Deep Learning](https://blog.paperspace.com/mixed-precision-training-benchmark/): designed and ran FP16 versus FP32 training benchmarks across NVIDIA A100 and V100 class GPUs, reporting throughput differences and when each precision pays off.",
    "[Computing GPU Memory Bandwidth with Deep Learning Benchmarks](https://blog.paperspace.com/understanding-memory-bandwidth-benchmarks/): compared theoretical against measured bandwidth using STREAM and BabelStream, explaining why spec sheet numbers and real world numbers differ.",
    "[How to Maximize GPU Utilization by Finding the Right Batch Size](https://www.digitalocean.com/community/tutorials/find-optimal-batch-size): profiled GPU memory limits and utilization across batch sizes, now republished in the DigitalOcean community library.",
    "[GPU Rendering with Core](https://blog.paperspace.com/gpu-rendering-with-core/): compared Redshift, Octane, and VRay rendering workflows and tradeoffs on cloud GPU hardware.",
    "[Exploring the Wonders of Computer Vision Using PyTorch](https://blog.paperspace.com/exploring-the-wonders-of-computer-vision-using-pytorch/) and [Facial Recognition with Deep Learning](https://blog.paperspace.com/facial-recognition-with-deep-learning/): hands on tutorials with reproducible Python code.",
    "Full author archive: [blog.paperspace.com/author/david-clinton](https://blog.paperspace.com/author/david-clinton/). Recent essays on AI and engineering at [daveclintonn.cc/blog](https://www.daveclintonn.cc/blog).",
  ],

  experience: [
    {
      role: "Software Engineer",
      company: "Mika (Ideal Appliances Ltd)",
      place: "Kenya",
      dates: "Oct 2025 to Present",
      bullets: [
        "Lead engineering for the core operations suite supporting retail and logistics teams across Kenya, Uganda, and Rwanda, and remain on call for production support.",
        "Developed native Kotlin Android apps for warehouse and warranty workflows, integrating CameraX, ML Kit barcode scanning, and Honeywell scanner hardware, and published them to Google Play.",
        "Backed the warehouse platform with ~1,600 automated tests, barcode verification gates, and duplicate prevention prior to SAP posting.",
        "Built automated evaluation suites for a production AI agent so every reported figure is verified against live data rather than estimated.",
        "Audited ~30,000 repair and warranty records against accounting and stock ledgers, uncovering and documenting 17 systemic discrepancies for the finance team.",
        "Built a real time data quality dashboard tracking 14 operational health checks for management, turning raw system data into a readable status view.",
        "Manage production infrastructure on Linux using Nginx, systemd, and Docker Compose, and wrote operational runbooks for the engineering team.",
      ],
    },
    {
      role: "Frontend Engineer",
      company: "Untapped Global",
      place: "Nairobi, Kenya",
      dates: "May 2022 to May 2024",
      bullets: [
        "Built investor facing dashboards in React and Next.js and deployed Apache Superset so investment teams could explore live performance data themselves.",
        "Published 3 reusable chart packages for Apache Superset to npm, focused on presenting numbers clearly to non technical readers.",
      ],
    },
    {
      role: "Technical Author",
      company: "Paperspace (now DigitalOcean)",
      place: "Remote",
      dates: "Jan 2021 to Feb 2022",
      bullets: [
        "Researched, benchmarked, and wrote 6 bylined technical articles on GPU performance, computer vision, and rendering, each with reproducible Python code in Jupyter notebooks.",
        "Designed the test setup for each piece, isolating one variable at a time and comparing theoretical against measured performance before drawing conclusions.",
        "Translated benchmark results into practical hardware and configuration recommendations for developers choosing what to pay for.",
      ],
    },
  ],

  moreExperienceTitle: "Part Time Contract Work",
  moreExperience: [
    {
      role: "Developer Relations Engineer (Contract)",
      company: "Studio1HQ",
      place: "Remote",
      dates: "May 2024 to Present",
      bullets: [
        "Wrote a measured React Native performance tutorial, running repeated trials on a physical phone across 3 release builds and reporting results and limits from the raw data.",
        "Author technical guides and reference applications across AI, cloud infrastructure, and developer tooling, testing every API and code sample hands on.",
      ],
    },
    {
      role: "Software Engineer (Contract)",
      company: "Tai Ora",
      place: "Remote",
      dates: "Jan 2024 to Sep 2026",
      bullets: [
        "Shipped Flutter apps to the App Store and Google Play backed by a Django service on AWS, supporting a production rollout across three schools.",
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
  ],

  skills: [
    ["Testing & Benchmarking", "Benchmark Design, Repeated Trial Methodology, GPU Profiling, Memory Bandwidth (STREAM, BabelStream), Mixed Precision Throughput, Mobile Performance Testing, Automated Test Suites"],
    ["Writing", "Benchmark Write Ups, Tutorials, Explainers, Runbooks, Data Visualization, Turning Raw Results into Plain Recommendations"],
    ["Platforms", "Android (Kotlin, Jetpack Compose), iOS (App Store releases via Flutter), Linux"],
    ["Languages & Tools", "Python, TypeScript, Kotlin, Go, Bash, SQL, PyTorch, CUDA, Jupyter, NumPy, Docker, GitHub Actions"],
    ["Hardware", "NVIDIA A100 and V100 class GPUs, Cloud GPU Instances, Honeywell Barcode Scanners, Android Devices"],
  ],

  education: [
    "Bachelor of Education (Science), Kenyatta University, Kenya (2015 to 2019)",
    "Introduction to Programming Using Python, Udacity (2020)",
  ],
};
