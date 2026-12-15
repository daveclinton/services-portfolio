import assert from "node:assert/strict"
import test from "node:test"
import { readFileSync } from "node:fs"
import vm from "node:vm"
import ts from "typescript"
import { CHAT_LIMITS, streamChat } from "../lib/ai-client.ts"
import { buildProjectScopeRequest, PROJECT_SCOPE_ANSWER_LIMIT, projectScopeQuestions } from "../lib/project-scope.ts"

test("discovery reviews one description and adds optional details individually without sending early", () => {
  const slots = [], generated = []
  let cursor = 0, nodes = [], tree
  const jsx = (type, props) => ({ type, props: props ?? {} })
  const modules = {
    react: {
      useState(initial) { const index = cursor++; if (!(index in slots)) slots[index] = typeof initial === "function" ? initial() : initial; return [slots[index], (value) => { slots[index] = typeof value === "function" ? value(slots[index]) : value }] },
      useRef(current) { return slots[cursor++] ??= { current } }, useEffect() {},
    },
    "react/jsx-runtime": { jsx, jsxs: jsx, Fragment: "fragment" },
    "react-dom": { flushSync(callback) { callback(); render() } },
    "@/components/ui/button": { Button: "button" }, "@/lib/scroll": { focusElement() {} },
    "@/lib/project-scope": { buildProjectScopeRequest, PROJECT_SCOPE_ANSWER_LIMIT, projectScopeQuestions },
  }
  const source = ts.transpileModule(readFileSync(new URL("../components/portfolio/project-scope-form.tsx", import.meta.url), "utf8"), { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS } }).outputText
  const exports = {}
  vm.runInNewContext(source, { exports, require(name) { assert(name in modules, name); return modules[name] } })
  function render() {
    cursor = 0; nodes = []
    tree = exports.ProjectScopeForm({ onGenerate: (request) => generated.push(request), onCancel() {}, consent: "Consent notice" })
    const visit = (node) => {
      if (Array.isArray(node)) { node.forEach(visit); return }
      if (!node || typeof node !== "object") return
      nodes.push(node)
      if (node.props.ref) node.props.ref.current = node
      visit(node.props.children)
    }
    visit(tree)
  }
  const text = (node) => typeof node === "string" ? node : Array.isArray(node) ? node.map(text).join("") : node?.props ? text(node.props.children) : ""
  const find = (type, label) => nodes.find((node) => node.type === type && (!label || text(node.props.children) === label))
  const submit = () => { tree.props.onSubmit({ preventDefault() {} }); render() }
  const type = (value) => { find("textarea").props.onChange({ target: { value } }); render() }
  render()
  assert.equal(find("button", "Review answers").props.disabled, true)
  submit()
  assert(find("textarea"), "a blank problem cannot reach review")
  type("Order lookup for 30 warehouse staff using SAP. Branch access only.")
  submit()
  assert(!find("textarea"), "one answer reaches review without five more screens")
  assert(find("button", "Generate project brief"))
  assert.equal(generated.length, 0)
  assert(find("summary", "Add details (optional)"))
  find("button", projectScopeQuestions[4].label).props.onClick(); render()
  type("Start with a small pilot.")
  assert(find("button", "Save detail"))
  submit()
  assert(text(tree).includes("Start with a small pilot."))
  assert.equal(generated.length, 0)
  find("button", "Back").props.onClick(); render()
  assert.equal(find("textarea").props.value, "Order lookup for 30 warehouse staff using SAP. Branch access only.")
  submit(); submit()
  assert.equal(generated.length, 1)
  assert(generated[0].includes("Start with a small pilot."))
  assert(generated[0].includes("Details may already be included in the problem description"))
})

test("discovery requires a real problem and preserves unknowns instead of inventing requirements", () => {
  assert.throws(() => buildProjectScopeRequest([]), /six project questions/)
  assert.throws(() => buildProjectScopeRequest(projectScopeQuestions.map(() => "   ")), /describe the problem/)
  const answers = ["  Reduce time looking up orders.  ", "", "SAP Business One", "", "", "Fewer calls to a manager"]
  const request = buildProjectScopeRequest(answers)
  assert(request.includes("What problem should this project solve?\nReduce time looking up orders."))
  assert(request.includes("Which systems does it need to work with?\nSAP Business One"))
  assert.equal(request.match(/Not provided\. Clarify before agreeing scope\./g).length, 3)
  assert.equal(answers[0], "  Reduce time looking up orders.  ")
  assert.throws(() => buildProjectScopeRequest(["x".repeat(PROJECT_SCOPE_ANSWER_LIMIT + 1), "", "", "", "", ""]), /shorten each answer/)
})

test("maximum Unicode discovery answers fit the chat API including consent and identifiers", async (t) => {
  const request = buildProjectScopeRequest(projectScopeQuestions.map(() => "🛠".repeat(PROJECT_SCOPE_ANSWER_LIMIT)))
  assert([...request].length < CHAT_LIMITS.messageChars)
  let payload
  t.mock.method(globalThis, "fetch", async (_url, options) => {
    assert(new TextEncoder().encode(options.body).length < CHAT_LIMITS.requestBytes)
    payload = JSON.parse(options.body)
    return new Response('event: done\ndata: {"finish_reason":"stop"}\n\n')
  })
  for await (const event of streamChat({
    messages: [{ role: "user", content: request }],
    workflow: "project_scope",
    improvementLogging: true,
    conversationId: "0b6d3f0e-6f3a-4c1e-9a55-2f5d8c7e1a90",
    turnId: "1b6d3f0e-6f3a-4c1e-9a55-2f5d8c7e1a90",
  })) assert.equal(event.type, "done")
  assert.equal(payload.workflow, "project_scope")
  assert.equal(payload.improvementLogging, true)
  assert.equal(payload.messages[0].content, request)
})
