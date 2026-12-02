@AGENTS.md

# Resumes

Resumes live in `resume/`, one content file per application in `resume/source/content/`, built with `node resume/source/build.js <content file>`. Model new ones on `resume/source/content/warp-software-engineer-product.js`, which is the reference voice.

## Voice

Write like an experienced engineer, not a plain-English explainer.

- Use standard engineering terms instead of describing them. "Enforcing role-based access control", not "it sees only what the signed-in person is allowed to see". "Tool-use grounding", not "makes the agent look up every figure instead of guessing".
- One sentence per bullet, an action verb first, then the impact or the metric. No multi-sentence storytelling bullets.
- Keep every real number: ~1,600 tests, ~30,000 records, 17 discrepancies, 20 minutes per order, 10,000+ records, a 12-engineer team.
- The summary is a short professional statement: years, scope, ownership, a "Core stack:" line. No first person.
- Skills use Title Case groups (Languages, Front End, Back End & Data, AI Systems, Security & Infrastructure).
- Avoid filler AI tells: leverage, robust, seamless, spearheaded, cutting-edge.

## No dashes or hyphens

Never use em dashes (—), en dashes (–) or hyphens in resumes or anywhere in portfolio copy. Write date ranges as "Oct 2025 to Present", write compound words as separate words ("full stack", "end to end", "on call"), and use a comma or a new sentence where a dash would go. This applies to the user's own pasted text too. Code is exempt.

## The user's wording wins

When the user gives resume text, use it word for word. Don't tone it down, reword it or "correct" its claims. The user has confirmed these facts:

- They lead engineering for Mika's core operations suite.
- They are always on call, supporting people, and the rotations claim stands.
- They wrote operational runbooks for the engineering team.
- They own security at Mika: the SapForge authorization engine, audit trail, identity and IT change control, and they handle security incidents and breaches. See `professional-knowledge/openai-upload-ready/evidence--mika-security-engineering.md`. Never publish incident details or findings.

Only add claims of your own that `professional-knowledge/` or the user supports. Inherited systems are "inherited" or "took over", never "built".

## Interview prep

Every application gets an interview prep guide alongside its resume, in `resume/interview-prep/Company_Role.md` (same name as the PDF). Each guide covers: what the role cares about most, a "Tell me about yourself" answer of about 90 seconds, why this company, role specific technical questions with suggested answers, honest answers for gaps, behavioral questions (point to the user's real stories, never invent one), practical items (salary, notice, relocation) and questions to ask the interviewer. Answers are first person and use only facts the resume or `professional-knowledge/` supports. The practical section states the user's current salary as they give it (as of Dec 2026: 250,000 KES gross per month, no benefits), so they answer consistently with the application form. The repo is public, so leave out any other private details. Model new guides on `resume/interview-prep/Burn_AI_Automation_Engineer.md`.

## Employment type

The only full-time roles are Paperspace (Jan 2021 to Feb 2022), Untapped Global and Mika. GiveSuite, Element Pay, Tai Ora and Studio1HQ were part-time contracts done outside office hours. Put the full-time roles under Experience and the rest under a "Part-Time Contract Work" section with "(Contract)" in each title, so overlapping dates don't read as parallel jobs.
