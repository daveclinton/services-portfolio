# Interview Prep: Pwani Oil Group, Senior Executive, Automation (RPA Developer)

Resume: `resume/Pwani_Senior_Executive_Automation_RPA_Developer.pdf`, cover letter alongside it. On site, Kikambala. Sent after the 1 Dec 2026 deadline.

**What they care about most:** automations that actually run in production (4 to 5 solutions, including unattended bots), on ERP and finance processes, integrated with Excel, email, web portals, KRA iTax and eTIMS. They also want governance, measured business value, user training, and someone who can coach a junior RPA executive.

**Your strongest cards:** 4 unattended scheduled automations in production on SAP, warehouse posting to SAP after scanning, eTIMS and M-Pesa integrations you maintain, a multi company group (they list that as an advantage), and measured savings (20 minutes per order, ~133,000 trips).

**Your gaps:** no UiPath or Power Automate, no RPA certification (they call it *mandatory*), and your degree is in Education, not Computer Science. Prepare for these (section 5).

**Before the call:** read about Pwani Oil (edible oils, soaps and fats, a manufacturing and FMCG group based in Kikambala). Watch an introduction to UiPath Studio and Orchestrator, and to Power Automate Desktop, so you can talk about them in their terms. Start the free UiPath Academy path now.

---

## 1. "Tell me about yourself"

> I'm an automation and software engineer with six years of experience, and I lead engineering for the core operations suite at Mika, a home appliance group with five companies across Kenya, Uganda and Rwanda. Most of my work is taking manual finance and operations processes and automating them against SAP.
>
> I have four unattended automations running in production. Two create sales orders automatically between our group companies, which removed about 20 minutes of typing per order. One copies fleet trips into SAP, about 133,000 records so far, and one reconciles invoices paid with loyalty points. In the warehouse, delivery notes, goods issues and goods receipts post to SAP automatically after staff scan the documents. I also maintain our KRA eTIMS, M-Pesa and bank payment integrations.
>
> Every automation I build has run logs, a preview before it writes, an exception queue for a person to review, and alerts when it fails, and I document all of it in our systems handbook. I'm applying because Pwani is the kind of multi company manufacturing group where this work pays off quickly, and I'd like to build that capability here.

---

## 2. Process and value

**"How do you choose which process to automate?"**
> Volume times time per transaction, then how rule based it is, then risk. I sit with the people doing it and time it. That's where the 20 minutes per order came from. High volume, rule based, low risk work goes first. Anything touching financial records gets a preview and a human exception queue until the error rate is proven.

**"How do you measure the value of an automation?"**
> Time per transaction before and after, multiplied by volume, plus errors avoided. The run logs give me exact volumes. For the order automation: about 20 minutes saved per order, times the orders it processes each month.

**"Walk me through an automation end to end."** Use intercompany sales orders: the problem (staff retyping purchase orders from one company as sales orders in another), the design (scheduled, reads new open purchase orders, creates the sales order through the SAP Service Layer), the safeguards (dry run preview, one run at a time per company, SAP rejections held and alerted by email, a person can release a held order), the result (20 minutes per order saved), and support (logged runs, documented in the handbook).

---

## 3. Integrations they named

- **ERP:** SAP Business One through the Service Layer and SAP HANA. Pwani's ERP may be different (ask). Say the patterns transfer: documents, approvals, reconciliation.
- **KRA eTIMS:** you maintain the integration that sends each showroom invoice to eTIMS for a KRA signature and QR code, and the Rwanda RRA equivalent. Know how it fails: if the background worker stops, sales save but fiscalisation doesn't happen, so it must be monitored.
- **KRA iTax:** no evidence of this in your systems. If you have done iTax work, have a concrete example ready. If not, say iTax is a web portal with no full public API, which is exactly where an RPA bot (UiPath or Power Automate Desktop) is the right tool, for example filing withholding returns or downloading statements.
- **Excel and email:** your automations email alerts and reports. Know how UiPath handles Excel (Excel activities, Workbook activities) and Outlook or Microsoft 365 mail.
- **M-Pesa and bank:** M-Pesa Daraja payments and NCBA bank payment notifications that match customer payments automatically.

---

## 4. Reliability and governance

**"How do you monitor bots and handle failures?"**
> Every run is logged with its result. A run that stops answering for 20 minutes is closed as interrupted, the same action can't run twice at once, and when SAP rejects a document it's held and the team gets an email. Across our systems I run uptime monitoring on about 90 monitors with Telegram alerts. In UiPath terms, that's Orchestrator logs, queues with retries, and alerts.

**"How do you secure bots?"**
> Bots get their own service accounts with the least access they need, credentials in a vault and never in the script, and every action attributable in logs. I designed our access control with an immutable audit trail. In UiPath that maps to Orchestrator credential assets and robot accounts.

**"Kenya Data Protection Act?"**
> Collect only what's needed, restrict access by role, keep an audit trail, and keep personal data only as long as required. Our location tracking already prunes history under a retention policy. Be honest that you haven't run formal compliance work.

---

## 5. The gaps

**"You haven't used UiPath or Power Automate."**
> True, my automations are written in code. But the hard parts of RPA aren't the tool: picking the right process, handling exceptions, making bots safe to rerun, monitoring them and supporting them. I've done all of that in production. I'm already working through UiPath Academy and plan to sit the certification within the first months. And for processes where there's an API, like SAP Service Layer, code integration is more reliable than screen automation, so having both lets the team choose the right tool for each process.

**"The certification is mandatory."**
> Give a date. Example: "I'm enrolled in the UiPath Automation Developer Associate path and will complete the Professional certification by [date]." Only say this if you have started.

**"Your degree is in Education."**
> My degree is a science degree, and I've worked as a software engineer for six years, leading engineering in a multi company group. The work speaks for itself.

**"Have you supervised a junior?"** Use real examples only: reviewing code, onboarding someone, the training sign off and runbooks you wrote so others can support the systems.

---

## 6. Practical items

- **Current salary:** 250,000 KES gross per month. **Benefits:** none.
- **Location:** the job is in Kikambala. Be clear on whether you would relocate to the coast.
- **Notice period:** know yours at Mika.

## 7. Questions to ask

1. Which ERP does the group run, and is there an RPA platform licence already (UiPath or Power Automate)?
2. Which processes are on the list first, and are any bots already in production?
3. How is the Executive, RPA working today, and what would you want me to change for them?
4. How do you measure automation value today?
5. What does support look like after go live: who gets the alert at 2am?
