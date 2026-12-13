import type { ChatWorkflow } from "@/lib/ai-client"

// What the composer is doing. These values change together, so one reducer
// owns them and every action leaves a valid combination.
export type Composer = {
  draft: string
  workflow: ChatWorkflow
  /** A task category picked on the empty screen; it shapes the placeholder. */
  group: string | null
  /** The question being revised, and what to restore if the edit is cancelled. */
  editing: { id: string; previousDraft: string; previousWorkflow: ChatWorkflow } | null
  /** The project scope form's starting text while the form is open. */
  scope: string | null
}
export type ComposerAction =
  | { type: "type"; draft: string }
  | { type: "suggest"; draft: string }
  | { type: "restore"; workflow: ChatWorkflow }
  | { type: "pickGroup"; group: string | null }
  | { type: "pickTask"; workflow: ChatWorkflow; prompt: string }
  | { type: "startEdit"; id: string; content: string; workflow: ChatWorkflow }
  | { type: "cancelEdit" }
  | { type: "hold"; draft: string; workflow?: ChatWorkflow }
  | { type: "sent"; workflow: ChatWorkflow; keepDraft?: boolean }
  | { type: "closeScope" }
  | { type: "reset" }

export const emptyComposer: Composer = { draft: "", workflow: "chat", group: null, editing: null, scope: null }

export function composerReducer(state: Composer, action: ComposerAction): Composer {
  switch (action.type) {
    case "type":
      return { ...state, draft: action.draft }
    case "suggest":
      return state.draft ? state : { ...state, draft: action.draft }
    case "restore":
      return { ...state, workflow: action.workflow }
    case "pickGroup":
      return { ...state, group: action.group, workflow: "chat" }
    case "pickTask":
      return action.workflow === "project_scope"
        ? { ...state, editing: null, workflow: action.workflow, scope: action.prompt }
        : { ...state, editing: null, workflow: action.workflow, draft: action.prompt }
    case "startEdit":
      return {
        ...state,
        editing: { id: action.id, previousDraft: state.editing?.previousDraft ?? state.draft, previousWorkflow: state.editing?.previousWorkflow ?? state.workflow },
        draft: action.content, workflow: action.workflow, group: null, scope: null,
      }
    case "cancelEdit":
      return state.editing ? { ...state, draft: state.editing.previousDraft, workflow: state.editing.previousWorkflow, editing: null } : state
    // Consent is missing: keep the question in the box until it is given.
    case "hold":
      return action.workflow ? { ...state, draft: action.draft, workflow: action.workflow, editing: null, group: null } : { ...state, draft: action.draft }
    // A tapped follow up leaves anything typed in the box alone.
    case "sent":
      return { ...emptyComposer, workflow: action.workflow, draft: action.keepDraft ? state.draft : "" }
    case "closeScope":
      return { ...state, scope: null, workflow: "chat", draft: "" }
    case "reset":
      return emptyComposer
  }
}
