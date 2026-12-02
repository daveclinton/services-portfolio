---
type: evidence
slug: mika-systems-handbook-and-monitoring
claim: David leads the Mika engineering systems handbook and runs uptime monitoring and alerting for Mika's systems.
confidence: confirmed
evidence_type: repository
title: Mika systems handbook and monitoring
company: mika
verified_at: 2026-12-02
source_path: /Users/daveclintonn/dawda-workspace/systems-handbook
---

# Mika systems handbook and monitoring

The user confirmed on 2026-12-02 that they actively lead and work on this project. All commits are
from `itappsupport-dawda`, the user's work account.

- A Docusaurus 3 site (React 19, Node.js 20, Mermaid diagrams, local search) with 181 pages,
  versioned releases, and a `check_docs.py` validation step before build.
- Covers architecture, applications, workflows, 9 server sheets, operations (access, triage,
  logs, database checks, making and verifying a change), incidents and a support log, and
  generated API and source references.
- Read only collection scripts gather Linux and Windows server metadata over existing SSH aliases
  to keep the reference pages current.
- Monitoring: Uptime Kuma with about 90 monitors alerting to Telegram, per printer monitoring,
  status pages, and an external healthchecks.io watcher. Includes a "why systems go down"
  write up after the 1 Dec 2026 outage, and a gateway migration and failover audit (Dec 2026).

Public repo: never name servers, hosts, IP addresses, or incident specifics on resumes or the site.
