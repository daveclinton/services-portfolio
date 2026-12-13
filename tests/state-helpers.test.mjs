// Pure state helpers behind Ask AI: the composer reducer and safe storage.
import assert from "node:assert/strict"
import test from "node:test"
import { composerReducer, emptyComposer } from "../lib/ask-ai-composer.ts"
import { readStorage, removeStorage, writeStorage } from "../lib/safe-storage.ts"

test("editing a question remembers the first draft and cancelling restores it", () => {
  let state = composerReducer(emptyComposer, { type: "type", draft: "half typed" })
  state = composerReducer(state, { type: "pickGroup", group: "hiring" })
  state = composerReducer(state, { type: "startEdit", id: "user-1", content: "First question", workflow: "role_fit" })
  assert.deepEqual(state.editing, { id: "user-1", previousDraft: "half typed", previousWorkflow: "chat" })
  assert.equal(state.group, null)
  // Switching to a second question keeps the original draft to return to.
  state = composerReducer(state, { type: "startEdit", id: "user-2", content: "Second question", workflow: "chat" })
  assert.equal(state.editing.previousDraft, "half typed")
  state = composerReducer(state, { type: "cancelEdit" })
  assert.deepEqual(state, { ...emptyComposer, draft: "half typed", workflow: "chat" })
})

test("sending clears every mode, and a tapped follow up keeps the typed draft", () => {
  const busy = { draft: "typed", workflow: "role_fit", group: "hiring", editing: { id: "u", previousDraft: "", previousWorkflow: "chat" }, scope: "seed" }
  assert.deepEqual(composerReducer(busy, { type: "sent", workflow: "role_fit" }), { ...emptyComposer, workflow: "role_fit" })
  assert.equal(composerReducer(busy, { type: "sent", workflow: "chat", keepDraft: true }).draft, "typed")
})

test("tasks open the scope form or fill the composer, and a suggestion never overwrites typing", () => {
  const scope = composerReducer(emptyComposer, { type: "pickTask", workflow: "project_scope", prompt: "Connect two systems" })
  assert.equal(scope.scope, "Connect two systems")
  assert.equal(scope.draft, "")
  assert.deepEqual(composerReducer(scope, { type: "closeScope" }), emptyComposer)
  assert.equal(composerReducer(emptyComposer, { type: "pickTask", workflow: "chat", prompt: "Show results" }).draft, "Show results")
  assert.equal(composerReducer({ ...emptyComposer, draft: "mine" }, { type: "suggest", draft: "suggested" }).draft, "mine")
  assert.equal(composerReducer(emptyComposer, { type: "suggest", draft: "suggested" }).draft, "suggested")
})

test("storage failures are contained", () => {
  const throwing = { getItem() { throw new Error("SecurityError") }, setItem() { throw new Error("QuotaExceededError") }, removeItem() { throw new Error("SecurityError") } }
  globalThis.window = { localStorage: throwing, sessionStorage: throwing }
  assert.equal(readStorage("local", "k"), null)
  assert.equal(writeStorage("session", "k", "v"), false)
  assert.doesNotThrow(() => removeStorage("session", "k"))
  // Blocked storage can throw on access itself.
  globalThis.window = { get localStorage() { throw new Error("SecurityError") } }
  assert.equal(readStorage("local", "k"), null)
  const values = new Map()
  globalThis.window = { sessionStorage: { getItem: (k) => values.get(k) ?? null, setItem: (k, v) => values.set(k, v), removeItem: (k) => values.delete(k) } }
  assert.equal(writeStorage("session", "k", "v"), true)
  assert.equal(readStorage("session", "k"), "v")
  delete globalThis.window
})
