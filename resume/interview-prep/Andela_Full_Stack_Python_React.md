# Interview Prep: Andela Certification, Full Stack Engineer (Python + React)

Step 1: **Fullstack Python Engineer: React, Skill Test** (75 min, desktop only).
Step 2: **Technical Interview** (live, about an hour).

Passing makes you "Andela Certified" and eligible to be matched to client roles. Passing does not guarantee a job: a client can add its own interview after matching.

Sources are candidate reports, not official Andela documentation, so the exact format may differ: [Glassdoor](https://www.glassdoor.com/Interview/Andela-Interview-Questions-E882830.htm), [PracHub: Python and React assessment](https://prachub.com/interview-experiences/andela-software-engineer-interview-experience-practical-python-and-react-assessment-f0090d22f6), [PracHub: technical assessment overview](https://prachub.com/resources/andela-technical-assessment-skills-tests-live-review-and-independent-preparation), [Dataford guide](https://dataford.io/interview-guides/andela/software-engineer), [InterviewQuery guide](https://www.interviewquery.com/guides/andela-software-engineer), [Frontend Junction](https://www.frontend-junction.com/interview-experience/andela-frontend-engineering-interview-experience).

---

## 0. Is this a good fit for you?

**Yes, for the certification itself.** Python and React is your strongest pairing: Django, FastAPI and Python automations at Mika, and React and Next.js at Mika, Untapped Global and Element Pay. Picking React over Angular was right; your Angular work is limited to one admin dashboard at Tai Ora.

**The jobs listed under it today:**

| Role | Fit | Why |
|---|---|---|
| Full Stack Engineer Benchmarker (Andela internal) | Good | Python, TypeScript, JavaScript; remote; 0h overlap required. Calibrating assessments plays to your writing and testing background. |
| Althea, Senior Full Stack (Python / React, backend focused) | Possible stretch | Strong match on APIs, third party integrations, webhooks, async workflows, auth, multitenancy, observability, and founder facing ownership. Gaps: asks 7+ years of Python (you have 6 years total), Flask (you use Django and FastAPI), GCP deployment (you have used GCP Workload Identity Federation for CI only), and 5h overlap with US Eastern time (your afternoon and evening). |
| Millennium, Python & Angular, on site in Bangalore | No | Angular focused and 100% on site in India. |
| Indeed, Senior Fullstack | No | Java and Spring Boot are must haves, and LATAM or US candidates are preferred. |

**Bottom line:** get certified. Your profile fits Python and React backend heavy roles like Althea's, and certification is what unlocks them.

---

## 1. Before you start the skill test

- **Read the instructions on the start screen twice.** Reports differ on whether AI tools and outside research are allowed (one candidate said AI was allowed on the React part). Follow exactly what your test says; breaking the rules can disqualify you.
- Desktop or laptop, charger plugged in, stable internet (have phone hotspot ready), quiet room, camera working if it asks for proctoring.
- Block 90 minutes with no interruptions. Close Slack, WhatsApp and email.
- Have a local Python 3.12 and Node setup working in case you want to test logic, if the rules allow.
- Make sure your Andela profile matches your resume: Mika, Untapped, Paperspace full time; contracts listed as part time.

---

## 2. What the skill test likely contains

Candidates describe the Python and React test as three parts:

1. **Debugging:** find and fix a bug in existing code.
2. **Two Python functions using data structures:** practical, not LeetCode puzzles. Think grouping, counting, sorting, filtering dictionaries and lists.
3. **A React layout:** build a small UI from a spec, often a list with filtering.

Some React tests also include **multiple choice questions on React and React Testing Library**.

### Time plan for 75 minutes

- 5 min: read everything first.
- 15 min: debugging.
- 25 min: the two Python functions (12 each, then edge cases).
- 25 min: React.
- 5 min: rerun tests, check edge cases.

If you get stuck on one part, move on and come back.

---

## 3. Debugging drills

How to debug under time pressure:
1. Run it and read the actual error or wrong output.
2. Check the usual suspects: off by one, wrong comparison, mutating a list while looping over it, mutable default arguments, integer vs float division, `is` vs `==`, missing `return`, wrong dict key, timezone or date parsing.
3. Change one thing at a time and rerun.

**Practice. Find the bugs:**

```python
def add_item(item, items=[]):          # bug: mutable default shared across calls
    items.append(item)
    return items

def average(nums):
    return sum(nums) / len(nums)       # bug: crashes on empty list

def remove_negatives(nums):
    for n in nums:
        if n < 0:
            nums.remove(n)             # bug: mutating while iterating skips elements
    return nums
```

Fixes:

```python
def add_item(item, items=None):
    items = [] if items is None else items
    items.append(item)
    return items

def average(nums):
    return sum(nums) / len(nums) if nums else 0.0

def remove_negatives(nums):
    return [n for n in nums if n >= 0]
```

**React bugs to recognise:**
- Missing `key` on list items, or using the array index as key in a list that reorders.
- Mutating state (`items.push(x); setItems(items)`) instead of `setItems([...items, x])`.
- `useEffect` with a missing dependency, or one that sets state it depends on (infinite loop).
- Stale state in an updater: use `setCount(c => c + 1)`.
- Controlled input without `onChange`, or `value` undefined at first render.

---

## 4. Python data structure drills

Know these cold: `dict`, `collections.Counter`, `defaultdict`, `sorted(key=...)`, `itertools.groupby` (after sorting), list and dict comprehensions, `set` operations, `heapq.nlargest`, string `split`/`strip`/`lower`, `datetime.strptime`.

Write each in under 10 minutes, with edge cases (empty input, ties, missing keys, case differences).

**1. Group orders by customer and total them, sorted by total descending, ties by name:**

```python
from collections import defaultdict

def totals_by_customer(orders):
    totals = defaultdict(float)
    for o in orders:
        totals[o["customer"]] += o["amount"]
    return sorted(totals.items(), key=lambda kv: (-kv[1], kv[0]))
```

**2. Top K most frequent words, case insensitive, ignoring punctuation:**

```python
import re
from collections import Counter

def top_words(text, k):
    words = re.findall(r"[a-z']+", text.lower())
    return [w for w, _ in sorted(Counter(words).items(), key=lambda kv: (-kv[1], kv[0]))[:k]]
```

**3. Merge overlapping time ranges (e.g. bookings):**

```python
def merge_ranges(ranges):
    merged = []
    for start, end in sorted(ranges):
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged
```

**4. Find records in A that are missing or different in B (reconciliation, like your SAP audits):**

```python
def reconcile(a, b, key="id"):
    b_by_key = {r[key]: r for r in b}
    missing = [r for r in a if r[key] not in b_by_key]
    changed = [r for r in a if r[key] in b_by_key and r != b_by_key[r[key]]]
    return missing, changed
```

**5. Flatten a nested dict into dotted keys:**

```python
def flatten(d, prefix=""):
    out = {}
    for k, v in d.items():
        key = f"{prefix}.{k}" if prefix else k
        if isinstance(v, dict):
            out.update(flatten(v, key))
        else:
            out[key] = v
    return out
```

**6. Practice on your own (no solutions):**
- Given transactions with dates, return the running balance per day.
- Given a list of employees with manager IDs, return each manager's direct reports.
- Validate a string of brackets `()[]{}`.
- Two sum: indices of two numbers that add up to a target, in O(n).
- Group anagrams.
- Paginate a list: `page(items, page, size)` returning items and total pages.

Be ready to state time complexity: dict lookups O(1), sorting O(n log n), nested loops O(n²).

---

## 5. React drills

Build each from scratch in a fresh Vite or plain React setup, without AI help, in 20 minutes:

1. **Filterable list:** fetch or receive an array of products; a search input filters by name (case insensitive); a dropdown filters by category; show "No results" when empty.
2. **Todo list:** add, toggle done, delete, count of remaining.
3. **Data table:** sortable columns (click header toggles ascending/descending), pagination.
4. **Form with validation:** required fields, email format, disabled submit until valid, error messages under fields.
5. **Fetch with states:** loading, error, empty, and data; cancel the request on unmount with `AbortController`.

Reference shape for the filter task:

```tsx
import { useMemo, useState } from "react";

type Product = { id: number; name: string; category: string };

export function ProductList({ products }: { products: Product[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const categories = useMemo(
    () => ["all", ...new Set(products.map((p) => p.category))],
    [products]
  );

  const visible = products.filter(
    (p) =>
      p.name.toLowerCase().includes(query.trim().toLowerCase()) &&
      (category === "all" || p.category === category)
  );

  return (
    <div>
      <input
        aria-label="Search products"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
        {categories.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
      {visible.length === 0 ? (
        <p>No results</p>
      ) : (
        <ul>
          {visible.map((p) => (
            <li key={p.id}>{p.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

Note the details graders look for: derived state computed, not stored; stable keys; accessible labels; empty state handled.

**Layout basics to have ready:** Flexbox (`display: flex; gap; justify-content; align-items`), CSS Grid (`grid-template-columns: repeat(auto-fill, minmax(200px, 1fr))`), and a responsive breakpoint with a media query.

---

## 6. React and React Testing Library quick review (for multiple choice)

- **Rendering:** state change re renders the component and its children; `React.memo`, `useMemo`, `useCallback` avoid unnecessary work.
- **Hooks rules:** only at the top level, only in components or custom hooks.
- **`useEffect`:** runs after render; dependency array controls when; return a cleanup function.
- **`useRef`:** mutable value that doesn't trigger re render; DOM access.
- **`useContext`:** avoid prop drilling; all consumers re render when the value changes.
- **`useReducer`:** complex state transitions.
- **Keys:** stable and unique among siblings.
- **Controlled vs uncontrolled inputs.**
- **Lifting state up** to the closest common parent.

**React Testing Library:**
- Query priority: `getByRole` > `getByLabelText` > `getByPlaceholderText` > `getByText` > `getByTestId`.
- `getBy` throws if not found; `queryBy` returns `null` (use for asserting absence); `findBy` is async and waits.
- Use `userEvent` (not `fireEvent`) to simulate real typing and clicks: `await user.type(input, "abc")`.
- `await screen.findByText(...)` for things that appear after a fetch.
- Test behaviour the user sees, not implementation details or state.

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

test("filters by name", async () => {
  const user = userEvent.setup();
  render(<ProductList products={[{ id: 1, name: "Kettle", category: "kitchen" }, { id: 2, name: "Fan", category: "home" }]} />);
  await user.type(screen.getByLabelText(/search products/i), "ket");
  expect(screen.getByText("Kettle")).toBeInTheDocument();
  expect(screen.queryByText("Fan")).not.toBeInTheDocument();
});
```

---

## 7. The live technical interview (step 2)

About an hour, camera on, screen sharing. Covers past experience, problem solving, communication and technical depth. Candidates report Python fundamentals, FastAPI, AI related services, and time and space complexity. You may get a live coding task in Python or React; talk through your thinking out loud.

### "Tell me about yourself" (90 seconds)

> I'm a full stack engineer with six years of experience, mostly Python on the back end and React on the front end. I lead engineering for the core operations suite at Mika, a home appliance group across Kenya, Uganda and Rwanda. I built the Django REST back end that connects warehouse, warranty and delivery workflows to SAP Business One and SAP HANA, with about 1,600 automated tests, and I rebuilt the operations console in React, Next.js and TypeScript.
>
> A lot of my work is integrations and reliability: a transactional outbox with idempotency keys and retries into SAP, four unattended automations in production, one of which removed about 20 minutes of manual entry per order, and an authorization engine with a full audit trail. I also built and run a production AI agent over live company data, with permission scoped tool calls and human approval before any change.
>
> Before Mika I was a frontend engineer at Untapped Global for two years, building investor dashboards in React and Next.js, and alongside that I've done remote contract work for several product teams, including a payments platform and an education app rolled out to three schools. I'm looking for remote roles where I own features end to end.

### Python fundamentals they may ask

- **List vs tuple vs set vs dict:** mutability, ordering, lookups. Sets and dicts are hash based, O(1) average lookup.
- **Mutable default arguments** (see section 3).
- **`*args` and `**kwargs`.**
- **Generators and `yield`:** lazy evaluation, memory efficiency for large data.
- **Decorators:** a function wrapping a function; e.g. timing, retry, auth checks. Be ready to write one:

```python
import functools, time

def retry(times=3, delay=0.5):
    def decorator(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            for attempt in range(times):
                try:
                    return fn(*args, **kwargs)
                except Exception:
                    if attempt == times - 1:
                        raise
                    time.sleep(delay * 2 ** attempt)
        return wrapper
    return decorator
```

- **Context managers:** `with` and `__enter__`/`__exit__`, or `contextlib.contextmanager`.
- **The GIL:** threads don't run Python bytecode in parallel; use threads or `asyncio` for I/O, processes for CPU work.
- **`asyncio`:** `async def`, `await`, when it helps (many concurrent I/O calls).
- **`is` vs `==`, shallow vs deep copy.**
- **Type hints and Pydantic** for validation.

### FastAPI and Django questions

- **"Build a small CRUD API."** Know a FastAPI route with a Pydantic model, path and query params, status codes, dependency injection (`Depends`) for the DB session or auth, and returning 404 with `HTTPException`.

```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI()
items: dict[int, dict] = {}

class Item(BaseModel):
    name: str
    price: float

@app.post("/items/{item_id}", status_code=201)
def create(item_id: int, item: Item):
    if item_id in items:
        raise HTTPException(409, "Item exists")
    items[item_id] = item.model_dump()
    return items[item_id]

@app.get("/items/{item_id}")
def read(item_id: int):
    if item_id not in items:
        raise HTTPException(404, "Not found")
    return items[item_id]
```

- **Django ORM:** N+1 queries and `select_related` (foreign keys) vs `prefetch_related` (many to many and reverse); `F` and `Q` objects; transactions with `transaction.atomic()`; migrations.
- **Auth:** JWT vs sessions; role based access control. Use your authorization engine as the example.
- **Background jobs:** Celery or Django Q; why you move slow work off the request.
- **Webhooks:** verify signatures (you did HMAC SHA512 with constant time comparison), respond fast, process async, make handlers idempotent.

### System design questions (likely for senior)

- **"Design a reliable integration with a third party API that is sometimes down."** Your transactional outbox: write the event in the same transaction as the business change, worker sends it with exponential backoff, idempotency key so retries can't duplicate, dead letter after the last attempt, replay tooling.
- **"How would you design a rate limiter?"** Token bucket per user or key in Redis.
- **"How do you scale a read heavy API?"** Indexes first, then caching (Redis), then read replicas; measure before optimising.

### AI questions (they reportedly ask about AI services)

- Walk through your Mika agent: tools instead of raw database access, each tool runs as the signed in user, writes become proposals a person approves, grounding check for figures, evaluation tests.
- Retrieval: hybrid keyword plus pgvector on your portfolio assistant, with a fixed evaluation set that found 5 false refusals.
- Using AI coding tools: you use them daily and review everything for correctness and security. Have one example of catching a wrong suggestion.

### Behavioural (use real stories only)

- **A production incident:** your real Mika incident. Structure: what broke, how you found out, how you limited impact, root cause, what you changed.
- **Disagreement with a stakeholder or teammate.**
- **Taking over a messy system:** the inherited shop sales and repair apps, moving them to version control, removing hardcoded credentials, writing runbooks.
- **Working remotely across time zones:** your contract work for remote teams alongside Mika.

---

## 8. Practical items

- **Rate:** Andela roles pay in USD. Decide your minimum monthly or hourly rate before any client call. For reference, your current salary is 250,000 KES gross per month with no benefits.
- **Availability and overlap:** most client roles need 4 to 6 hours overlap with US hours, meaning your afternoons and evenings. Decide what you can sustain alongside or instead of Mika.
- **Notice period:** know yours at Mika.

## 9. Questions to ask the interviewer

1. After certification, how does matching to client roles work, and how long does it usually take?
2. Which client roles are most in demand for Python and React engineers right now?
3. How are rates set: by me, by Andela, or per client?
4. What separates engineers who get matched quickly?

## 10. A 5 day plan

| Day | Focus |
|---|---|
| 1 | Python drills in section 4 (all 6 practice problems, timed). |
| 2 | React drills 1, 2 and 5 from scratch, timed. Review section 6. |
| 3 | Debugging drills, React drills 3 and 4, React Testing Library tests for your filter list. |
| 4 | Take the skill test. |
| 5 onward | Section 7: say your introduction out loud three times, write the FastAPI example from memory, prepare your incident story. |
