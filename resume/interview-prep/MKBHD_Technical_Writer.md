# Interview Prep: MKBHD, Technical Writer (Testing & Benchmarking Methodology)

Resume: `resume/MKBHD_Technical_Writer.pdf`. On site, New Jersey.

**What they care about most:** can you design a test that is fair and repeatable, run it, and explain the result so a normal viewer understands it? Your Paperspace benchmark articles and the React Native performance study are your proof. Have the links open during the call.

**Before the call:** watch 3 or 4 recent MKBHD reviews (a phone, a laptop, an EV or headphones) and note exactly what they test and how they show it on screen. Look at what they publish in writing, not just video. Have one opinion about a test they could add or tighten.

---

## 1. "Tell me about yourself"

> I'm a technical writer and software engineer, and the work I'm proudest of sits right where those meet: designing a benchmark, running it on real hardware, and turning the raw numbers into a recommendation people can act on.
>
> My first job in tech was at Paperspace, now part of DigitalOcean, where I wrote bylined articles on GPU performance: FP16 versus FP32 training throughput on A100 and V100 class GPUs, theoretical versus measured memory bandwidth using STREAM and BabelStream, and how to pick the right batch size. Those are all still live. More recently, for Studio1HQ, I ran a performance study on React Native: three release builds of the same app, repeated launch, navigation and scroll trials on a physical phone, and I reported the results *and* the limits of what the data showed.
>
> Day to day I lead engineering for the operations suite at Mika, which means I can build my own tooling: scripts, test harnesses, dashboards. That matters for this role, because the best testing methodology is one that's scripted and repeatable, not done by hand once.

About 90 seconds. Then stop.

---

## 2. Why MKBHD

> Your reviews are trusted because people believe the numbers. As testing becomes more of the brand, the method behind it has to be written down, repeatable, and explainable. That's exactly the work I've been doing on GPUs and phones, and I'd like to do it on the products people actually buy.

Mention one specific video or test you noticed.

---

## 3. Methodology (the core of the interview)

**"How would you design a phone battery test?"**
> First define what question we're answering: "how long does it last on a typical day" is different from "which phone is most efficient". Then fix everything except the phone: same screen brightness measured in nits with a meter, not a slider percentage; same network conditions, ideally the same Wi Fi and airplane mode for cellular variance; same scripted workload looping, like a set browsing, video and camera routine; same starting charge and temperature. Run each phone at least three times, report the median and the spread, and say what the test does *not* represent. Automate the workload with a script so a person's habits don't change the result.

**"How do you know a benchmark result is real and not noise?"**
> Repeat it. In my React Native study I ran repeated trials per build, and some differences that looked meaningful in one run disappeared across several. I report the spread, not just one number, and if two devices overlap within run to run variance I say they're effectively tied.

**"Spec sheet says X, your test says Y. What do you write?"**
> That's what my memory bandwidth article was about: theoretical bandwidth versus what you actually measure. I explain *why* they differ, in that case access patterns and overheads, and then tell the reader which number matters for what they're doing.

**"Isolate one variable at a time. Give an example."**
> In the mixed precision article, the only thing that changed between runs was FP16 versus FP32. Same GPU, same model, same batch size. Then a separate piece varied only batch size. If you change two things at once, you can't say which one caused the result.

**"How would you test something you've never tested before, say a new category like smart glasses?"**
> Start from what a buyer actually wants to know, list the claims the manufacturer makes, and design one measurable test per claim. Pilot it on one device, check it's repeatable, write the method down, then run it across the category. Publish the method so viewers can see how it works.

---

## 4. Writing

**"Write for an expert or a general viewer?"**
> Both, layered. Lead with the plain conclusion, "this phone lasts about an hour longer in our test", then the chart, then the method for people who want it. In my Paperspace work every claim was backed by reproducible code so an expert could check it, but the opening told a developer what to pay for.

**"How do you handle a result that contradicts the brand's expectation, or our own reviewer's impression?"**
> Recheck the setup first, because a surprising result is often a test error. If it holds, publish it with the method. Trust comes from the method being right, not from the result being popular.

**"Show us your writing process."**
> Question, test design, pilot run, full runs, raw data kept, then the draft. I write the methodology section first because it forces me to be exact, then the conclusion, then the explanation in between.

---

## 5. Gaps to address honestly

- **Consumer hardware reviews:** your benchmarks were cloud GPUs and phones, not a range of consumer products. Answer: "The method transfers. A GPU throughput test and a phone battery test have the same discipline: control variables, repeat, report spread."
- **Video:** your work is written. If asked, say you'd like to work closely with the video team and that you understand the writing has to feed what's shown on screen. Only mention on camera work if you have done some.
- **Relocation to New Jersey:** you are open to relocating. Your US work authorization is not confirmed, so don't claim the right to work there. Before the call, decide your answer if they ask about visa sponsorship.

---

## 6. Behavioral

**"Tell me about a time your data was wrong."** Use a real case. A good one: the React Native study, where you reported limits instead of overclaiming. Or the Mika audit where you found 17 discrepancies across ~30,000 records.

**"Working with a fast moving content team?"**
> Studio1HQ is deadline driven content alongside a full time engineering job, so I'm used to turning tested, accurate work around quickly without cutting the testing.

---

## 7. Questions to ask them

1. Which tests do you run today, and which ones do you think are least repeatable?
2. Is the methodology published, or internal?
3. Do you have a lab setup (meters, fixed lighting, thermal control), or would this role help build it?
4. How does the written work relate to the videos: a script input, a companion article, or both?
5. What would a great first 90 days look like?
