# Walkthrough: presenting the Mika AI assistant to Hyfin

**Deck:** `Hyfin_Deep_Dive_Slides.excalidraw` (same folder). Drag it onto excalidraw.com.
**Length:** about 15 minutes uninterrupted. If they give you less time, skip the slides marked *(skippable)*.
**The story in one line:** *"A demo needs a good prompt. Production needs five rules enforced in code: no data leaks, no made-up numbers, no silent changes, stays up, and capped cost."*

### How the green and blue tags work (read this twice)

Some slides have two tags:
- **BUILT** (green) is what you shipped at Mika or on your portfolio assistant.
- **PRODUCTION STANDARD** (blue) is the pattern big tech uses, and what you'd build for GAIA.

This is your biggest advantage. You show what you built **and** that you know what world-class looks like. Say it confidently: *"Here's what I built, and here's the standard I'd hold GAIA to."* Never let the blue column sound like it's already running at Mika. If they probe, you'll be caught, and that costs far more than it gains.

---

## Before you start

- Load the deck on excalidraw.com, with [daveclintonn.cc/ask-ai](https://www.daveclintonn.cc/ask-ai) in a second tab.
- **Moving between slides:** click the frame name (top left of each slide), then press **Shift+2** to zoom to it. Practise this.
- Share only the browser tab.
- Open with: *"I've got about 15 minutes of slides on the Mika assistant and how I'd take it to production scale for GAIA. Interrupt me any time."*

---

## Slide 1: Requirements (1 min)

**Point at:** the grey box → the 3 safety rules → the 2 production rules.

> "At Mika, staff ask questions in plain English and get answers from live SAP data. It's in production and used every day.
> Getting a demo working is easy. Making it safe on financial data is the hard part. I worked to five rules. Three are about safety: no data leaks, no made-up numbers, no silent changes. Two are about production: it stays up when a model provider fails, and cost and abuse are capped.
> Everything after this is how each rule is enforced in code, not in the prompt."

---

## Slide 2: Architecture (2 min)

**Point at:** left to right along the top row, then down to the approval service, then the blue tags.

> "Staff use our Next.js app. Requests go to the Django back end, which already handles login, roles and keeping each company's data separate.
> The agent loop is the part I built. It controls the tool budget and the grounding check. The model never touches the database. It can only call read-only tools, and those run **as the signed-in user** against SAP HANA.
> Anything that changes data goes through a separate approval service.
> The two blue-tagged parts are the production standard I'd put around it. First, an **AI gateway**, like Uber's: one service in front of every model call that handles rate limits in Redis, routing between OpenAI and Gemini, removing personal data, and tracing. Second, an **audit log and tracing** with OpenTelemetry."

**If asked "is the gateway at Mika?":** "The assistant already supports both OpenAI and Gemini behind one interface. Pulling limits, redaction and tracing into a single gateway service is the next step, and it's what I'd build first at GAIA."

---

## Slide 3: One question, step by step (2 min)

**Point at:** the example question, then steps 1 to 6, then the loop note, then the bottom text.

> "Take a question like 'What were Nairobi branch sales last week?'
> One: we authenticate the user: role and company. Two: rate limiting, a token bucket in Redis. Three: the model, through the gateway, picks a tool. Four: the tool runs as that user, read-only. Steps three and four can repeat, but only up to a fixed budget.
> Five: code checks that any numbers in the answer came from a lookup. Six: the answer streams back with a source line, and the whole turn is logged.
> Every step has a timeout, and every tool call is recorded: who asked, which tool, how long it took, how many tokens, and what it cost."

**Swap in a real question** staff ask.

---

## Slide 4: Rule 1, no data leaks (1.5 min)

**Point at:** the green column, then the blue column.

> "What I built: every lookup runs as the signed-in user, using the permissions the company already has. That's least privilege. Companies are kept separate by the platform. Internal IDs are removed from answers. On a separate text-to-SQL project I built, the AI can only query approved views, every query is validated, and each company's database credentials are encrypted.
> The production standard: Uber's gateway removes personal data before it goes to an outside model and puts it back afterwards. Microsoft Copilot and Glean only search documents the user can open. And OWASP's top 10 risks for AI apps says tools should be read-only by default, which is how I split reads from writes.
> Security comes from permissions, not prompts."

**If asked about prompt injection:** "It can change what the AI says, but not what it can see or do. Reads are capped by the user's permissions, and writes need approval."

---

## Slide 5: Rule 2, no made-up numbers (1.5 min)

**Point at:** follow the flowchart, then the BUILT line, then the PRODUCTION STANDARD line.

> "After the AI drafts an answer, code checks: does it have numbers, and was a lookup made? Numbers with no lookup go back to the AI with 'look it up first.' Answers that pass go out with a source line saying what was counted and when. Totals come from SAP, not from the model doing arithmetic.
> The next level is checking each figure against the lookup result, with an output guardrail that scores grounding before anything is sent. DoorDash reported cutting hallucinations by about 90% with that pattern in their support bot.
> Don't ask the model to be accurate. Make it impossible to send an unsupported number."

**If asked "does it compare each number today?":** answer honestly about your code. If not, say "today it checks that a lookup happened; checking each figure is the next step."

---

## Slide 6: Rule 3, no silent changes (1.5 min)

**Point at:** steps 1 to 4, then the token list, then the OWASP note.

> "The AI can propose a change, but it can't make one. The user reviews it and approves, and that creates a one-time token.
> The token works once, so it doubles as an **idempotency key**: if the request is retried, it can't write twice. It expires, so nobody approves stale data. It belongs to one user and runs with their permissions. And it's recorded: who approved what, and when.
> OWASP calls the risk here 'excessive agency', and the fix is a person approving high-impact actions. That's exactly this."

---

## Slide 7: Guardrails in layers (1 min) *(skippable)*

**Point at:** the three columns, left to right.

> "Meta's LlamaFirewall works on the idea that no single check is enough, so there's a guard at each stage.
> Before the model: authentication, rate limits, and a prompt-injection classifier. I built that one on my portfolio assistant, and it rejects forged role tags in code. Around the tools: an allow-list, read-only access as the user, a budget, and writes only through approval. After the model: the grounding check, the source line, and stripping IDs. Anything a tool returns is treated as data, never as instructions.
> Assume one layer fails; the next still holds."

---

## Slide 8: AI gateway: limits, cost, uptime (2 min)

**Point at:** the left column, then the right column.

> "Uber runs every model call through one GenAI gateway. That's the pattern I'd use.
> For rate limits: a token bucket in Redis, shared by all servers and made atomic with a Lua script. It limits each user and each company on requests per minute, tokens per minute, and spend per day. Tokens are estimated up front and corrected with real usage afterwards. Cost goes down further by using a small model for planning, a big one for answers, and keeping the prompt prefix stable so the provider's cache gets hits.
> For uptime: a timeout on every call, retries with backoff and jitter only for rate limits and server errors, a circuit breaker per provider, failover between OpenAI and Gemini, and degrading gracefully. On my portfolio assistant, if OpenAI is down, users still get the source material without the written answer."

**If asked "why Redis?":** "Rate limits must be shared across every server and updated atomically, otherwise each instance gives away its own budget. Redis is fast, and a Lua script makes 'check and take' one step. Mika's platform already runs Redis."

**If asked about your portfolio assistant's limiter:** "It's one small server, so it keeps limits in memory. For anything with more than one instance, Redis is the default."

---

## Slide 9: Observability (1 min) *(skippable)*

**Point at:** the left column, then the right column.

> "I trace every turn using the OpenTelemetry GenAI conventions: question, model call, tool calls, grounding check, answer. Each step records the model, tokens, cost, latency and tool. Personal data stays out of the traces.
> On top of that sit SLOs: p95 time to first token, error and fallback rate per provider, how often the grounding check fails, how often it wrongly refuses, and cost per answer per company. I'd alert on spikes and review a weekly sample of real conversations."

**Be clear what's built:** your portfolio assistant logs a turn ID and first-token latency. Full OpenTelemetry tracing is the standard you'd bring.

---

## Slide 10: Evals and safe releases (1.5 min)

**Point at:** steps 1 to 5, then the purple "borrowed from" line, then the BUILT line.

> "I treat a prompt or model change like a code change. First, unit tests on the rules: permissions, approvals, the grounding check. Second, a golden set of real questions with expected facts. Third, an LLM judge, calibrated against human labels. Then a canary to a few users, then monitoring.
> This is borrowed from teams who've done it at scale. Morgan Stanley gates every AI use case behind evals. Shopify calibrates its LLM judge against human experts. DoorDash pairs an LLM judge with review of human samples.
> What I've built: unit tests on Mika's permissions, approvals, grounding and streaming, and eval sets on my portfolio assistant that caught five questions it was wrongly refusing."

---

## Slide 11: Stack decisions (1.5 min)

**Point at:** go down the rows. Don't read all of them; pick 4 or 5.

> "My stack choices are deliberately boring. Django because the roles and company isolation already exist, so there's one permission system, not two. SAP HANA through tools, so there's no copy to keep in sync. A gateway in front of OpenAI and Gemini for fallback and cost. Redis for limits and caching. Celery and RabbitMQ for long jobs like processing big files. PostgreSQL for an append-only audit log. And one agent loop with a budget, not a multi-agent framework, because it's easier to trace and test.
> Proven parts everywhere, so the only new risk is the AI, and it's fenced in."

**Make sure each "why" is your real reason.** They'll ask "did you consider X?"

---

## Slide 12: Applied to GAIA (1.5 min)

**Point at:** steps 1 to 6, then the three lines of text.

> "For GAIA, take a loan-book review. A lender's Excel or CSV is uploaded and processed as a background job. It's mapped to one standard format, with unknown columns flagged instead of guessed. It's validated for duplicates, impossible dates, and totals that don't add up. Portfolio metrics are calculated in SQL, not by the model. The agent explains them, and every number points to its rows. An analyst signs off, it goes in the audit log, and only then does it reach investors.
> Same five rules. And for large schemas I'd borrow Uber's QueryGPT approach: pick the relevant tables and columns first, so prompts stay small and cheap.
> I've done step three before. I audited about 30,000 repair records at Mika against stock and accounting and reported 17 issues to finance.
> That's it from me. Happy to go deeper anywhere."

---

## Hard questions, and how to answer them

| Question | Answer |
|---|---|
| How many people use it? | Your real number. |
| Why not RAG / a vector DB at Mika? | The data is structured and changes all the time in SAP. Live lookups beat copying it. I use hybrid RAG (pgvector + full-text) on my portfolio assistant, where the content is documents. |
| Why Redis for rate limits? | Shared across servers, atomic with Lua, fast. In-memory only works on one instance. |
| Why not a multi-agent framework? | Start simple (Anthropic's advice too). One loop is easier to trace, test and bound. Split into agents only when tools or tasks clearly need it. |
| How do you evaluate an LLM judge? | Label a set by hand, measure agreement between the judge and humans, and recheck it regularly. Shopify did exactly this. |
| What breaks first at scale? | Provider rate limits and cost. That's why the gateway, Redis token budgets and failover come first. |
| What would you build in your first 30 days at Hyfin? | The gateway (limits, tracing, failover), the audit log, and a golden eval set from real analyst questions, then the first workflow on top. |
| What was the hardest part? | One honest story, e.g. getting the approval token right (once, expiry, same user) or the grounding check. |

---

## Practise tonight (25 minutes)

1. Click through the deck once in silence.
2. Present it out loud with a timer. Aim for 15 minutes.
3. Present it again using only the yellow "Key point" lines.
4. Say the BUILT vs PRODUCTION STANDARD line out loud until it sounds natural.
5. Fill in your real usage numbers and a real example question for slide 3.

Sources: [Uber GenAI Gateway](https://www.uber.com/blog/genai-gateway/), [Uber QueryGPT](https://www.uber.com/blog/query-gpt/), [DoorDash RAG support with guardrails](https://www.zenml.io/llmops-database/rag-based-dasher-support-automation-with-llm-guardrails-and-quality-monitoring), [Meta LlamaFirewall](https://ai.meta.com/research/publications/llamafirewall-an-open-source-guardrail-system-for-building-secure-ai-agents/), [Morgan Stanley evals](https://openai.com/index/morgan-stanley/), [Shopify Sidekick evals](https://www.zenml.io/llmops-database/building-and-evaluating-sidekick-a-production-agent-for-e-commerce-merchants), [OWASP Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/), [Redis token bucket for LLM limits](https://mlflow.org/articles/rate-limiting-llm/), [OpenTelemetry GenAI spans](https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-spans/), [Anthropic: Building effective agents](https://www.anthropic.com/research/building-effective-agents).
