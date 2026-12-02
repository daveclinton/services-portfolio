# Interview Prep: A.Team, Senior Independent AI Engineer / Architect

Resume: `resume/ATeam_Senior_AI_Engineer_Architect.pdf`. Remote contract network, typical rates $120 to $170 an hour. Apply by Dec 3, 2026 at build.a.team/AI-Builders.

**What they care about most:** a track record of shipping AI into production, not demos or wrappers; understanding the tradeoffs; and being able to work directly with founders and CTOs to shape the approach.

**Your strongest card:** the Mika agent. It is in production on live ERP data, with real users, and the interesting part is the engineering around the model: permissions, approvals, grounding, evaluations. That is exactly the "not another chatbot wrapper" they are asking for.

**Risks:**
- **Region:** the post says Americas, Europe, or Israel. You are in Kenya. Lead with full overlap with European hours, and be ready for them to say no on region alone.
- **Rate:** your records list $50 to $75 an hour for AI work. A.Team's range is $120 to $170. Quote inside their range; quoting far below it reads as junior here.

---

## "Tell us what you've built" (paste into the application)

> I lead engineering for the core operations suite at Mika, a multi company appliance group across Kenya, Uganda and Rwanda, and I built and run its production AI agent. Staff ask questions in plain language and get answers from live SAP and platform data. The model never touches the database directly: it calls tools, and every tool runs as the signed in user, so the agent can never see more than the person using it. For writes, the agent can only propose an action; the user approves it once before it expires, and it executes through the same permission checked API a human request uses, with a full audit trail. A grounding check sends the model back to the data whenever it quotes figures it did not look up, and automated evaluations cover permissions, approvals, grounding and streaming. It runs on OpenAI and Gemini behind one interface.
>
> Around it I built the reliability layer: an authorization engine with an immutable audit trail, a transactional outbox with idempotency and replay into SAP, and four unattended automations in production, one of which removed about 20 minutes of manual entry per order. I am on call for these systems and lead our engineering handbook. Before that I shipped text to SQL analytics over SAP HANA with validated read only queries, a hybrid retrieval assistant measured against a fixed evaluation set (live at daveclintonn.cc/ask-ai), and multiprovider LLM chat rolled out across three schools. My first tech job was writing PyTorch and GPU benchmarking articles for Paperspace.

---

## 1. "Tell me about yourself" (90 seconds)

> I'm an AI engineer with six years of experience shipping production systems. Right now I lead engineering for the operations suite at Mika, a multi company group in East Africa, and the work I'm proudest of is our AI agent over live SAP data. It's in production with real staff, and most of the engineering is around the model, not in the prompt: tool calls run with the user's own permissions, writes are proposals a person approves, a grounding check stops it quoting numbers it didn't look up, and evaluations run on every change.
>
> I also build the boring parts that keep AI trustworthy: authorization with audit trails, idempotent automations, monitoring and on call. Before Mika I built investor dashboards at Untapped Global, and my first tech job was writing deep learning and GPU benchmarking pieces for Paperspace. I've been doing contract work alongside, so I'm used to working directly with founders and owning outcomes.

## 2. Architecture questions

**"How would you design an agent that can take actions safely?"**
> Least privilege tools, scoped to the caller. Reads run directly; writes become proposals with an expiry that a human approves, executed through the existing API so business rules and permissions aren't duplicated. Cap tool calls per turn, make writes idempotent, log every tool call with inputs and outputs. Then loosen autonomy per action type once evaluations and production data show it's safe.

**"How do you evaluate an LLM system?"**
> A fixed set of real questions with known answers, run on every change, plus targeted tests for the failure modes that matter: permission leaks, writes without approval, ungrounded numbers. On my portfolio assistant the fixed set caught five false refusals. Then watch production: log failures and feed them back into the set.

**"RAG or tools?"**
> Tools for live, structured data, because the answer has to be exact and current. Retrieval for unstructured text. I've used hybrid retrieval, keyword plus pgvector, because pure semantic search misses exact terms like product codes.

**"When would you not use an LLM?"**
> When the rules are known. My intercompany order automation is plain code with previews and an exception queue: cheaper, testable, and it never makes something up.

**"Tell me about text to SQL."**
> HANA Enterprise Intelligence: users pick approved schemas, the model drafts SQL, and it's validated and run read only before results come back as tables or charts. Credentials are encrypted per tenant. The validation and the read only connection are what make it safe, not the prompt.

## 3. Working as an independent

**"How do you work with a founder who wants an AI feature fast?"**
> Agree on what success looks like and how we'll measure it, ship a narrow version to real users quickly, with evaluations from day one, then widen it. Say no to autonomy the data doesn't support yet.

**"How do you handle time zones?"**
> I'm UTC+3, so I overlap fully with European working hours and with the US East Coast in the afternoon.

## 4. Practical

- **Rate:** decide before the call. Inside their $120 to $170 range.
- **Availability:** how many hours a week alongside Mika. Be honest that Mika is full time.
- **Region:** if they ask, you are based in Kenya and work European hours.

## 5. Questions to ask

1. How are builders matched to missions, and how often do people outside the listed regions get matched?
2. What does a typical AI mission look like: team size, length, hours per week?
3. How is the rate set: by me per mission, or by A.Team?
4. What separates builders who get repeat missions?
