# Interview Prep: BURN, AI & Automation Engineer

Resume: `resume/Burn_AI_Automation_Engineer.pdf`. Nairobi, full time, Data & Analytics department.

**What they care about most:** agents that act safely within bounds (guardrails, audit trail, failure containment), automation that actually runs in production (monitoring, logging, alerting, ownership), and judgment about when *not* to use AI. You have direct, real examples of all three. Lead with them.

**Before the call:** read BURN's website and recent news. They are a clean cookstove manufacturer, so look at how they sell (retail, distribution, pay as you go) and how carbon credits fit in. Data teams there likely handle sales, distribution, device usage and carbon monitoring data. Have one automation idea ready for each (see the last section).

---

## 1. "Tell me about yourself"

> I'm a software engineer with six years of experience, and right now I lead engineering for the core operations suite at Mika, a home appliance group that operates in Kenya, Uganda and Rwanda. Most of my work there is automation and integration: taking processes people did by hand and making them run reliably against our SAP system.
>
> Two pieces of work are closest to this role. First, I built and run a production AI agent that staff use to query live company data. It runs every lookup with the user's own permissions, it can propose a change but nothing executes until a person approves it, and every figure it reports has to come from a real lookup, which we enforce with automated tests. Second, I automated order entry between our group companies and vehicle trip logging, about 133,000 trip records, which removed roughly 20 minutes of typing per order. Those jobs have run logs, previews before saving, and an exception queue that sends unusual cases to a person.
>
> Before Mika I was a frontend engineer at Untapped Global, where I set up Apache Superset for self serve reporting, and before that I wrote GPU and PyTorch benchmarking articles for Paperspace. I'm applying because this role is the part of my job I enjoy most, turned into the whole job: finding where people lose time, and automating it safely.

Keep it to about 90 seconds. Stop there and let them pick what to ask about.

---

## 2. Why BURN, why this role

> I like that this is a central team. At Mika I've seen how automation built inside one team gets duplicated and then nobody owns it. A function that builds reusable patterns, with standard guardrails and evaluation, is how I think this should be done. I also want my work tied to a physical product and a measurable outcome, and BURN's work is easy to measure in households and emissions.

Add one specific thing you read about BURN before the call.

---

## 3. Agents and guardrails (expect the deepest questions here)

**"Walk me through an AI agent you've put into production."**
> Staff ask questions in plain language and the agent answers from live SAP and platform data. It works through tools, not free text over the database. Each tool runs as the signed in user, so role based access control applies to the agent exactly as it does to the person. Read tools run directly. For writes, the agent can only create a *proposed action*. The user sees it, presses Approve once, it expires if not approved, and then it runs through the same API endpoint and permission checks a human request would go through. So the agent never has more authority than the person using it.

**"How do you stop it hallucinating numbers?"**
> Tool use grounding. If a reply contains figures and the agent made no lookup in that turn, a check sends it back to fetch the data before it answers. Answers based on SAP data end with a source line stating what was counted and when. There's also a cap on how many lookups one answer can make, so a confused model can't loop. All of that is covered by automated tests: permissions, approvals, grounding and streaming.

**"How do you keep an audit trail of what an agent did and why?"**
> Every proposed action is stored with who asked for it, what the agent proposed, and who approved it, and the actual change goes through the normal API, so it lands in the same logs as human changes. The source line covers the "why" for answers. For a new agent at BURN I'd also store the tool calls and their inputs per conversation, so you can replay exactly what it saw.

**"How do you contain failures in an autonomous workflow?"**
> Limit scope first: give the agent the fewest tools it needs, with the narrowest permissions. Then cap retries and lookups, make writes idempotent so a retry can't double post, and route anything outside expected bounds to a person instead of guessing. On the automation side I use dead letter queues and replay, so a failure stops in a visible place and can be rerun safely once it's fixed.

**"How do you make sure an agent or automation is secure and governed?"**
> I own security for the operations suite at Mika, so I start from access control. I designed our authorization engine: every person or service gets access through tenant, application, role and explicit scope, all of it has to be active and unexpired, and every access decision and change is written to an append only audit trail. Agents and automations go through that same engine, so they can't do more than the person or service they act for. I also handle security incidents for the platform, and we run IT changes through a recorded approval and sign off workflow.

**"How do you evaluate an agent?"**
> A fixed set of real questions with known correct answers, run on every change. On my portfolio assistant I benchmarked it against a fixed evaluation set and found five cases where it refused questions it should have answered, then fixed them. At Mika the tests also check the safety rules: that a user can't see another role's data through the agent, and that writes can't happen without approval.

---

## 4. Automation and reliability

**"Describe an automation you built from start to finish."**
> Intercompany order entry. Staff were retyping orders from one group company into another, about 20 minutes each. I first wrote it as a Go service with PostgreSQL, then moved it into the main Django platform on its own background worker, keeping its schedules, history and settings, so there was one less system to support. Every run is logged, there's a preview mode that shows what would be written, the same job can't run twice at once for a company, late runs aren't repeated, and unusual orders go to a person.

**"How do you make sure data reaches downstream systems reliably?"**
> Transactional outbox. The event is written in the same database transaction as the business change, under a stable idempotency key. A worker sends it to SAP with exponential backoff, dead letters it after the last attempt, and it can be replayed under the same key, so a replay never creates a duplicate.

**"What monitoring do you put on production automations?"**
> Run logs per job, health checks, structured logging, and a data quality dashboard I built that tracks 14 operational health checks for management. Deploys roll back automatically if the health check fails. I'm on call for these systems and I wrote the runbooks for the engineering team.

**"Have you used Airflow?"**
> Not in production. But I've built the things Airflow gives you by hand: scheduled jobs with retries and backoff, locks so a job can't run twice at once, no catch up of missed runs, run history, and replay. In Airflow terms that's DAGs, retries, max active runs, catchup off, and task logs. So for me it's learning the tool, not the concepts, and I pick up tools quickly.

**"Tell me about working with data quality."**
> I audited about 30,000 repair and warranty records against the accounting and stock ledgers and found 17 systemic discrepancies, which I documented for the finance team. That's the kind of validation I'd want to automate here: run the checks on a schedule and alert when they break, instead of finding problems in a quarterly audit.

---

## 5. Judgment: AI or not

**"When would you NOT use AI?"** (They will ask this. The posting says it three times.)
> When the rules are known. Intercompany order entry is a good example: it looks like something you could throw an LLM at, but the mapping is deterministic, so I wrote it as normal code with validation and a human exception queue. It's cheaper, testable, and it never makes something up. I use an LLM where the input is genuinely unstructured, like a free text question from staff, and even then the LLM only decides *which* tool to call; the data comes from deterministic code.

**"How do you decide what to automate first?"**
> Time lost multiplied by how often it happens, then risk. I talk to the people doing the work, measure roughly how long it takes (that's where the 20 minutes per order came from), and start with high volume, low risk, rule based work. Anything that writes to financial records gets previews and human review first, and I loosen that once the error rate is proven.

---

## 6. Behavioral

**"Tell me about a production incident."**
Use your real Mika incident (you've said you can talk one through). Structure:
1. What broke and how you found out (alert, user report?).
2. What you did first to stop the impact.
3. How you found the root cause.
4. What you changed so it can't happen the same way again (a test, a check, a runbook entry).

**"Tell me about inheriting a messy system."**
> At Mika I took over legacy shop sales and repair applications. I moved the code into version control, removed hardcoded credentials, and wrote operational runbooks so the team wasn't depending on one person. I was careful to stabilize before changing behavior.

**"How do you work with non technical stakeholders?"**
> I sit with the people doing the work. The order automation came from watching staff retype orders. I explain changes in terms of their process, show previews before anything writes, and keep a person in the loop until they trust it.

---

## 7. Practical items

- **Current salary:** 250,000 KES gross per month (250K). Say exactly this, the same figure as on the application form.
- **Current benefits:** none.
- **Expected salary:** decide your number before the call. If asked first, give a range and say it depends on the full package (medical cover, pension, and so on), since you currently get no benefits.
- **Notice period:** know your notice period at Mika.

## 8. Questions to ask them

1. Which processes are you planning to automate first, and who owns them after launch?
2. Are any agents in production today, and what level of autonomy do you allow (suggest only, act with approval, act alone)?
3. What does the data stack look like: warehouse, orchestration, BI tool?
4. How do you plan to measure whether an automation delivered value?
5. How does this team work with the Data Science function day to day?

## Automation ideas to raise (frame as questions, you don't know their systems)

- Scheduled data validation on sales and distribution data, alerting on breaks instead of manual checks.
- Anomaly flags on device usage or repayment data, if they run pay as you go.
- Report generation that currently gets assembled by hand each week or month.
- An internal agent over approved reports, with the same permission and approval model you built at Mika.
