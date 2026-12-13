"use client"

import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from "react"
import { flushSync } from "react-dom"
import { ArrowUp, Check, ChevronLeft, Copy, CornerDownRight, Menu, Pencil, Plus, RotateCcw, Square, SquarePen, X } from "lucide-react"
import Link from "next/link"
import { useInView } from "motion/react"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { focusElement } from "@/lib/scroll"
import { readStorage, removeStorage, writeStorage } from "@/lib/safe-storage"
import { useBackToClose } from "@/lib/use-back-to-close"
import { composerReducer, emptyComposer } from "@/lib/ask-ai-composer"
import { Message, MessageAction, MessageActions, MessageContent } from "@/components/prompt-kit/message"
import { TextShimmer } from "@/components/prompt-kit/text-shimmer"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"
import { ASK_AI_START_PARAM, SiteMenu } from "@/components/portfolio/site-menu"
import { ProjectScopeForm } from "@/components/portfolio/project-scope-form"
import { AiTaskSuggestions } from "@/components/portfolio/ai-task-suggestions"
import { AiAnswerView, AnswerSources, viewSourceCount } from "@/components/portfolio/ai-answer-view"
import {
  AiApiError,
  CHAT_LIMITS,
  streamChat,
  stripCitationMarkers,
  parseAnswerView,
  parseViewState,
  viewInteractionContext,
  viewTranscript,
  answerConversationText,
  historyThroughQuestion,
  type AnswerView,
  type ChatPhase,
  type ChatIntent,
  type ChatTurn,
  type ChatWorkflow,
  type EvidenceSource,
  type ViewState,
} from "@/lib/ai-client"
import { aiTaskGroups, askAi, askAiStatus } from "@/lib/portfolio-data"
import { cn } from "@/lib/utils"

// Layout and interaction copied from the ChatGPT Android app (studied on a
// device, December 2026), rebuilt in this site's tone theme and components:
// - Floating round header buttons over the conversation: a menu that opens a
//   side drawer on the left, "new chat" on the right. No site bar.
// - Empty screen: a greeting, then task rows directly above the composer.
// - One pill composer pinned to the bottom: "+" (opens tasks as a bottom
//   sheet), the text box, and a round send button that turns into stop.
// - Questions in a tinted bubble on the right; answers full width without a
//   bubble, followed by an icon only action row and "↳" follow ups that send
//   on tap.
// - A round arrow button above the composer jumps to the latest message.
// Earlier open source sources still in use: prompt-kit's message blocks and
// text shimmer (MIT) and shadcn/ui's Message Scroller.

type Turn = {
  id: string
  role: "user" | "assistant"
  content: string
  status: "streaming" | "done" | "error" | "stopped" | "degraded"
  workflow?: ChatWorkflow
  sources?: EvidenceSource[]
  error?: string
  intent?: ChatIntent
  phase?: ChatPhase
  view?: AnswerView
  viewState?: ViewState
  contextActive?: boolean
  interactionContext?: string
}

const CONSENT_VERSION = "2026-09-22"
const CONSENT_STORAGE_KEY = "ask-ai:conversation-storage-consent"
const CONVERSATION_SESSION_KEY = "ask-ai:conversation-session-id"
const TURNS_STORAGE_KEY = "ask-ai:turns"

function newId(role: Turn["role"]) {
  return `${role}-${crypto.randomUUID()}`
}

// Consent lives in localStorage and is read through useSyncExternalStore, so
// there is no second copy in state. If storage is blocked, the choice still
// holds for this visit.
const consentListeners = new Set<() => void>()
let consentThisVisit = false
function subscribeConsent(listener: () => void) {
  consentListeners.add(listener)
  window.addEventListener("storage", listener)
  return () => {
    consentListeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}
const readConsent = () => consentThisVisit || readStorage("local", CONSENT_STORAGE_KEY) === CONSENT_VERSION
function giveConsent() {
  consentThisVisit = true
  writeStorage("local", CONSENT_STORAGE_KEY, CONSENT_VERSION)
  consentListeners.forEach((listener) => listener())
}


const phaseLabels: Record<ChatPhase, string> = {
  planning: "Reading your question", retrieving: "Finding evidence",
  writing: "Writing", formatting: "Building the view",
}

const fallbackFollowUps = [
  { label: "What are the tradeoffs?", prompt: "What documented tradeoffs and limitations relate to this answer? Separate the evidence from anything David would need to confirm." },
  { label: "What should I ask David?", prompt: "What remains unverified in this answer, and what should I ask David to clarify?" },
]

function replaceTurn(turns: Turn[], id: string, update: (turn: Turn) => Turn): Turn[] {
  return turns.map((turn) => (turn.id === id ? update(turn) : turn))
}

const iconActionClass = "size-9 rounded-full text-muted-foreground hover:text-foreground [&_svg]:size-[1.125rem]"

function CopyAction({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <MessageAction tooltip={copied ? "Copied" : label}>
      <Button
        variant="ghost"
        size="icon"
        aria-label={label}
        className={iconActionClass}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text)
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
          } catch {}
        }}
      >
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      </Button>
    </MessageAction>
  )
}

/** A round, floating header button, like the ChatGPT app's. */
const headerButtonClass = "pointer-events-auto size-11 rounded-full bg-(--chat-surface) shadow-sm hover:bg-(--chat-surface) hover:brightness-110 [&_svg]:size-5"

export function AskAiChat({ embedded = false, suggestedQuestion }: { embedded?: boolean; suggestedQuestion?: string } = {}) {
  const [turns, setTurns] = useState<Turn[]>([])
  const [composerState, dispatch] = useReducer(composerReducer, emptyComposer)
  const { draft, workflow, group: suggestionGroup, editing: editingQuestion } = composerState
  const showScope = composerState.scope !== null
  const [isStreaming, setIsStreaming] = useState(false)
  const [questionsRemaining, setQuestionsRemaining] = useState<number | null>(null)
  const consented = useSyncExternalStore(subscribeConsent, readConsent, () => false)
  const [showConsentError, setShowConsentError] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [tasksOpen, setTasksOpen] = useState(false)
  const [sheetGroup, setSheetGroup] = useState<string | null>(null)
  const [sourcesTurnId, setSourcesTurnId] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const inputRef = useRef<HTMLTextAreaElement | null>(null)
  const consentRef = useRef<HTMLInputElement | null>(null)
  const conversationIdRef = useRef<string | null>(null)
  const embeddedRef = useRef<HTMLDivElement>(null)
  const inView = useInView(embeddedRef, { once: true, amount: 0.3 })
  const hasSuggested = useRef(false)
  const restored = useRef(false)

  const hasConversation = turns.length > 0
  const taskGroup = aiTaskGroups.find((group) => group.id === suggestionGroup)
  const modeLabel = workflow !== "chat" ? askAi.workflows[workflow].label : !hasConversation ? taskGroup?.label : null
  const sheetTaskGroup = aiTaskGroups.find((group) => group.id === sheetGroup)
  const sourcesTurn = sourcesTurnId ? turns.find((turn) => turn.id === sourcesTurnId) : undefined
  // The placeholder says what to type right now, like ChatGPT's "Ask anything"
  // turning into "Describe or edit an image" when a tool is picked.
  const placeholder = editingQuestion
    ? askAi.editPlaceholder
    : hasConversation
      ? workflow === "chat" ? askAi.followUpPlaceholder : askAi.workflows[workflow].followUpPlaceholder
      : workflow !== "chat" ? askAi.workflows[workflow].placeholder : taskGroup?.placeholder ?? askAi.placeholder
  // The phone's Back button closes whichever sheet is open.
  useBackToClose(menuOpen || tasksOpen || sourcesTurnId !== null, () => {
    setMenuOpen(false)
    setTasksOpen(false)
    setSourcesTurnId(null)
  })
  const activeContext = turns.findLast((turn) => turn.contextActive && turn.status === "done" && turn.view && (turn.view.kind === "scope" || turn.viewState?.selectedId))

  // Blog-post version: offer a suggested question once the reader reaches it.
  useEffect(() => {
    if (!embedded || !inView || !suggestedQuestion || hasSuggested.current) return
    hasSuggested.current = true
    dispatch({ type: "suggest", draft: suggestedQuestion })
  }, [embedded, inView, suggestedQuestion])

  useEffect(() => () => abortRef.current?.abort(), [])

  // One conversation ID per browser tab; the server sends at most one alert per ID.
  useEffect(() => {
    let conversationId = readStorage("session", CONVERSATION_SESSION_KEY)
    if (!conversationId) {
      conversationId = crypto.randomUUID()
      writeStorage("session", CONVERSATION_SESSION_KEY, conversationId)
    }
    conversationIdRef.current = conversationId
  }, [])

  // The full page keeps the conversation across reloads in this tab.
  useEffect(() => {
    if (embedded) return
    try {
      const saved = JSON.parse(readStorage("session", TURNS_STORAGE_KEY) ?? "[]") as Turn[]
      if (Array.isArray(saved) && saved.length > 0) {
        // sessionStorage only exists in the browser, so the saved conversation
        // can only be restored after hydration; doing it during render would
        // make the server and client HTML differ.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setTurns(saved.map((turn) => {
          const view = parseAnswerView(turn.view)
          return { ...turn, view: view ?? undefined, viewState: parseViewState(view, turn.viewState), ...(turn.status === "streaming" ? { status: "stopped" as const } : {}) }
        }))
        const savedWorkflow = saved.findLast((turn) => turn.role === "user")?.workflow
        if (savedWorkflow && ["project_scope", "role_fit", "interview"].includes(savedWorkflow)) {
          dispatch({ type: "restore", workflow: savedWorkflow })
        }
      }
    } catch {}
    restored.current = true
  }, [embedded])

  // The site menu's shortcuts on other pages link here with ?start=<group>:
  // open that group's task sheet, then tidy the address.
  useEffect(() => {
    if (embedded) return
    const url = new URL(window.location.href)
    const groupId = url.searchParams.get(ASK_AI_START_PARAM)
    if (!groupId) return
    url.searchParams.delete(ASK_AI_START_PARAM)
    window.history.replaceState(window.history.state, "", url)
    if (!aiTaskGroups.some((group) => group.id === groupId)) return
    // The address only exists in the browser, so this runs after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSheetGroup(groupId)
    setTasksOpen(true)
  }, [embedded])

  useEffect(() => {
    if (embedded || !restored.current || isStreaming) return
    // If the tab's storage is full or blocked, the chat carries on from memory.
    writeStorage("session", TURNS_STORAGE_KEY, JSON.stringify(turns))
  }, [turns, isStreaming, embedded])

  async function streamAnswer(history: Turn[], selectedWorkflow: ChatWorkflow = "chat") {
    const assistantTurn: Turn = { id: newId("assistant"), role: "assistant", content: "", status: "streaming", workflow: selectedWorkflow }
    setTurns([...history, assistantTurn])
    setIsStreaming(true)

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    const update = (change: (turn: Turn) => Turn) =>
      setTurns((previous) => replaceTurn(previous, assistantTurn.id, change))

    try {
      for await (const event of streamChat({
        messages: history
          .filter((turn) => turn.role === "user" || turn.status === "done")
          .map((turn): ChatTurn => ({ role: turn.role, content: turn.role === "assistant" ? answerConversationText(turn.content, turn.view) : turn.content })),
        signal: controller.signal,
        improvementLogging: true,
        conversationId: conversationIdRef.current ?? undefined,
        turnId: crypto.randomUUID(),
        workflow: selectedWorkflow,
        interactive: true,
        interactionContext: history.at(-1)?.interactionContext ?? "",
      })) {
        if (abortRef.current !== controller || controller.signal.aborted) break
        if (event.type === "status") {
          update((turn) => ({ ...turn, phase: event.phase }))
        } else if (event.type === "view") {
          setTurns((previous) => previous.map((turn) => turn.id === assistantTurn.id
            ? { ...turn, view: event.view, contextActive: event.view.kind === "scope" }
            : event.view.kind === "scope" ? { ...turn, contextActive: false } : turn))
        } else if (event.type === "delta") {
          update((turn) => ({ ...turn, content: stripCitationMarkers(turn.content + event.text) }))
        } else if (event.type === "retrieval") {
          update((turn) => ({ ...turn, intent: event.intent }))
        } else if (event.type === "citations") {
          update((turn) => ({ ...turn, sources: event.sources }))
        } else if (event.type === "rate_limit") {
          setQuestionsRemaining(event.remaining)
        } else if (event.type === "error") {
          update((turn) => ({ ...turn, status: "error", error: event.detail }))
        } else if (event.type === "done") {
          update((turn) => (turn.status === "error" ? turn : { ...turn, status: event.finish_reason === "evidence_only" ? "degraded" : "done" }))
        }
      }
    } catch (error) {
      if (controller.signal.aborted) {
        update((turn) => ({ ...turn, status: "stopped" }))
      } else {
        const detail =
          error instanceof AiApiError ? error.message : "Something went wrong while answering. Try again."
        update((turn) => ({ ...turn, status: "error", error: detail }))
      }
    } finally {
      update((turn) => (turn.status === "streaming" ? { ...turn, status: "error", error: "The response was interrupted. Please try again." } : turn))
      if (abortRef.current === controller) {
        setIsStreaming(false)
        abortRef.current = null
      }
    }
  }

  function requireConsent() {
    setShowConsentError(true)
    focusElement(consentRef.current)
  }

  function ask(text: string) {
    const question = text.trim()
    if (!question || isStreaming) return
    const revision = editingQuestion ? historyThroughQuestion(turns, editingQuestion.id) : null
    if (revision?.length === 0) return
    if (!consented) {
      dispatch({ type: "hold", draft: question })
      requireConsent()
      return
    }
    setShowConsentError(false)
    setTasksOpen(false)
    const selectedWorkflow = workflow === "chat" && suggestionGroup === "planning" ? "project_scope" : workflow
    dispatch({ type: "sent", workflow: selectedWorkflow })
    const history = revision ? revision.slice(0, -1) : turns
    const interactionContext = revision ? revision.at(-1)?.interactionContext : viewInteractionContext(activeContext?.view, activeContext?.viewState)
    const userTurn: Turn = { id: newId("user"), role: "user", content: question, status: "done", workflow: selectedWorkflow, interactionContext }
    void streamAnswer([...history, userTurn], selectedWorkflow)
  }

  // ChatGPT sends a suggested follow up as soon as it is tapped. The answer's
  // selected item or brief goes with it, as it would from the composer.
  function sendFollowUp(prompt: string, turn: Turn) {
    if (isStreaming) return
    const selectedWorkflow = turn.workflow ?? "chat"
    const interactionContext = viewInteractionContext(turn.view, turn.viewState)
    if (!consented) {
      dispatch({ type: "hold", draft: prompt, workflow: selectedWorkflow })
      requireConsent()
      return
    }
    setShowConsentError(false)
    dispatch({ type: "sent", workflow: selectedWorkflow, keepDraft: true })
    const history = turns.map((item) => ({ ...item, contextActive: Boolean(interactionContext) && item.id === turn.id }))
    const userTurn: Turn = { id: newId("user"), role: "user", content: prompt, status: "done", workflow: selectedWorkflow, interactionContext: interactionContext || undefined }
    void streamAnswer([...history, userTurn], selectedWorkflow)
  }

  // Ask the last question again, replacing the last answer.
  function retry() {
    if (isStreaming) return
    if (!consented) {
      requireConsent()
      return
    }
    const lastUser = turns.findLast((turn) => turn.role === "user")
    if (!lastUser) return
    void streamAnswer(historyThroughQuestion(turns, lastUser.id), lastUser.workflow)
  }

  function stop() {
    abortRef.current?.abort()
  }

  function editQuestion(turn: Turn) {
    if (isStreaming) return
    dispatch({ type: "startEdit", id: turn.id, content: turn.content, workflow: turn.workflow ?? "chat" })
    setShowConsentError(false)
    focusElement(inputRef.current)
  }

  function cancelQuestionEdit() {
    if (!editingQuestion) return
    dispatch({ type: "cancelEdit" })
    focusElement(inputRef.current)
  }

  function newChat() {
    abortRef.current?.abort()
    abortRef.current = null
    setIsStreaming(false)
    const conversationId = crypto.randomUUID()
    writeStorage("session", CONVERSATION_SESSION_KEY, conversationId)
    removeStorage("session", TURNS_STORAGE_KEY)
    conversationIdRef.current = conversationId
    flushSync(() => {
      setTurns([])
      dispatch({ type: "reset" })
      setMenuOpen(false)
      setTasksOpen(false)
      setShowConsentError(false)
    })
    focusElement(inputRef.current)
  }

  function openTasks(groupId: string | null = null) {
    setSheetGroup(groupId)
    setMenuOpen(false)
    setTasksOpen(true)
  }

  function chooseTask(selectedWorkflow: ChatWorkflow, prompt: string) {
    setTurns((previous) => previous.map((turn) => ({ ...turn, contextActive: false })))
    setShowConsentError(false)
    flushSync(() => { dispatch({ type: "pickTask", workflow: selectedWorkflow, prompt }); setTasksOpen(false) })
    focusElement(selectedWorkflow === "project_scope" ? document.getElementById("project-scope-answer") : inputRef.current)
  }

  function changeSuggestionGroup(groupId: string | null, returnToComposer = false) {
    dispatch({ type: "pickGroup", group: groupId })
    if (returnToComposer) focusElement(inputRef.current)
  }

  // Like ChatGPT's small print under its composer: one quiet line.
  const consentNotice = (
    <div className="mt-2 px-3 text-center text-[0.8125rem] leading-snug tracking-normal text-muted-foreground">
      {consented ? (
        questionsRemaining !== null && questionsRemaining <= 5 ? (
          <p aria-live="polite">
            {questionsRemaining} question{questionsRemaining === 1 ? "" : "s"} left today
          </p>
        ) : null
      ) : (
        <label className="inline-flex cursor-pointer items-start gap-2 text-left">
          <input
            ref={consentRef}
            type="checkbox"
            checked={consented}
            onChange={(event) => {
              if (event.target.checked) {
                giveConsent()
                setShowConsentError(false)
              }
            }}
            aria-describedby={showConsentError ? "conversation-consent-error" : undefined}
            className="mt-px size-4 shrink-0 accent-primary"
          />
          <span>
            I agree to save this chat for 30 days to improve answers.{" "}
            <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">
              Privacy
            </Link>
          </span>
        </label>
      )}
      {showConsentError && !consented ? (
        <p id="conversation-consent-error" role="alert" className="mt-1.5 text-caption text-destructive">
          Tick the box above to send your question.
        </p>
      ) : null}
    </div>
  )

  const composer = (
    <div>
      {activeContext && !editingQuestion ? (
        <div className="mb-2 flex items-center justify-between gap-2 px-2 text-caption text-muted-foreground">
          <span>{activeContext.view?.kind === "scope" ? "Your next question includes this brief." : "Your next question includes the item you picked."}</span>
          <Button type="button" variant="ghost" size="sm" className="rounded-full" disabled={isStreaming} onClick={() => setTurns((previous) => previous.map((turn) => ({ ...turn, contextActive: false })))}>Remove</Button>
        </div>
      ) : null}
      <label htmlFor="ask-ai-input" className="sr-only">
        {editingQuestion ? "Edit your question" : hasConversation ? askAi.followUpLabel : askAi.inputLabel}
      </label>
      <form
        data-empty={!draft.trim()}
        data-running={isStreaming}
        className="group/composer flex w-full min-w-0 flex-col rounded-[1.75rem] border border-border/40 bg-(--chat-surface) shadow-[0_2px_16px_rgb(0_0_0/0.14)] transition-[border-color,box-shadow] focus-within:border-input"
        onSubmit={(event) => {
          event.preventDefault()
          if (isStreaming) stop()
          else ask(draft)
        }}
      >
        {editingQuestion ? (
          <div className="flex items-center justify-between gap-2 border-b border-border/70 py-1 pr-1.5 pl-4">
            <p id="ask-ai-edit-hint" className="flex min-w-0 items-center gap-2 text-caption text-muted-foreground">
              <Pencil className="size-3.5 shrink-0" aria-hidden="true" />
              <span><span className="font-semibold text-foreground">Editing.</span> Later answers will be replaced.</span>
            </p>
            <Button type="button" variant="ghost" size="icon" className="size-9 shrink-0 rounded-full" aria-label="Cancel edit" onClick={cancelQuestionEdit}>
              <X aria-hidden="true" />
            </Button>
          </div>
        ) : null}
        {modeLabel ? (
          <div className="px-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="h-auto min-h-8 max-w-full gap-1.5 rounded-full py-1 pr-2 pl-3 text-left whitespace-normal"
              disabled={isStreaming}
              aria-label={`Remove ${modeLabel}`}
              onClick={() => changeSuggestionGroup(null, true)}
            >
              {modeLabel}<X aria-hidden="true" />
            </Button>
          </div>
        ) : null}
        <div className="flex min-w-0 items-end gap-1 p-1.5">
          {!embedded ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Choose a task"
              aria-haspopup="dialog"
              disabled={isStreaming}
              onClick={() => openTasks(suggestionGroup)}
              className="size-10 shrink-0 rounded-full text-foreground [&_svg]:size-6"
            >
              <Plus aria-hidden="true" strokeWidth={1.75} />
            </Button>
          ) : null}
          <textarea
            ref={inputRef}
            id="ask-ai-input"
            value={draft}
            onChange={(event) => dispatch({ type: "type", draft: event.target.value })}
            onKeyDown={(event) => {
              if (event.key === "Escape" && isStreaming) {
                event.preventDefault()
                stop()
                return
              }
              if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return
              event.preventDefault()
              ask(draft)
            }}
            placeholder={placeholder}
            autoComplete="off"
            enterKeyHint="send"
            rows={1}
            maxLength={CHAT_LIMITS.messageChars}
            aria-describedby={editingQuestion ? "ask-ai-input-hint ask-ai-edit-hint" : "ask-ai-input-hint"}
            className={cn(
              "chat-input max-h-48 min-h-10 min-w-0 flex-1 resize-none overflow-y-auto bg-transparent py-2 text-base leading-6 text-foreground outline-none [field-sizing:content] placeholder:text-muted-foreground",
              embedded ? "pl-3" : "pl-1"
            )}
          />
          <span id="ask-ai-input-hint" className="sr-only">
            Press Enter to send and Shift and Enter for a new line. Press Escape to stop an answer.
          </span>
          {/* Send and stop share one slot and swap with a scale animation. */}
          <div className="relative size-10 shrink-0">
            <Button
              type="submit"
              size="icon"
              aria-label={editingQuestion ? "Send revised question" : "Send question"}
              disabled={!draft.trim() || isStreaming}
              tabIndex={isStreaming ? -1 : 0}
              className="absolute inset-0 size-full rounded-full transition-[transform,opacity] duration-150 group-data-[running=true]/composer:scale-0 group-data-[running=true]/composer:opacity-0 disabled:opacity-30 [&_svg]:size-5"
            >
              <ArrowUp aria-hidden="true" strokeWidth={2.25} />
            </Button>
            <Button
              type="submit"
              size="icon"
              aria-label="Stop answering"
              tabIndex={isStreaming ? 0 : -1}
              aria-hidden={!isStreaming}
              className="absolute inset-0 size-full rounded-full transition-[transform,opacity] duration-150 group-data-[running=false]/composer:pointer-events-none group-data-[running=false]/composer:scale-0 group-data-[running=false]/composer:opacity-0"
            >
              <Square className="size-3.5 fill-current" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </form>
      {consentNotice}
    </div>
  )

  // Message handlers are read through a ref, so the list below only rebuilds
  // when the conversation changes, not on every keystroke in the composer.
  const messageActions = useRef({ editQuestion, sendFollowUp, retry })
  useLayoutEffect(() => {
    messageActions.current = { editQuestion, sendFollowUp, retry }
  })
  const isEditing = editingQuestion !== null
  const messages = useMemo(() => turns.map((turn, index) => {
    const isLast = index === turns.length - 1
    if (turn.role === "user") {
      return (
        <Message key={turn.id} className="group flex-col items-end gap-1 pl-10 sm:pl-24">
          <MessageContent className="min-w-0 max-w-full rounded-[1.375rem] bg-(--chat-surface) px-4 py-2.5 whitespace-pre-wrap">
            {turn.content}
          </MessageContent>
          {turn.interactionContext ? <p className="px-2 text-caption text-muted-foreground">Sent with the item you picked.</p> : null}
          <MessageActions className="-mr-1.5 transition-opacity duration-150 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:focus-within:opacity-100">
            <CopyAction text={turn.content} label="Copy question" />
            <MessageAction tooltip="Edit question">
              <Button type="button" variant="ghost" size="icon" aria-label="Edit question" className={iconActionClass} disabled={isStreaming} onClick={() => messageActions.current.editQuestion(turn)}>
                <Pencil aria-hidden="true" />
              </Button>
            </MessageAction>
          </MessageActions>
        </Message>
      )
    }
    // Like ChatGPT, the status line gives way to the words once they arrive.
    const thinking = turn.status === "streaming" && !turn.error && (!turn.content || turn.phase === "formatting")
    const finished = turn.status !== "streaming"
    // One count for the Sources pill: the view's cited passages when the
    // answer has a view, otherwise the citation links.
    const sourceCount = turn.status === "done" && turn.view && viewSourceCount(turn.view) ? viewSourceCount(turn.view) : turn.sources?.length ?? 0
    const showSources = finished && Boolean(turn.content) && sourceCount > 0
    return (
      <Message key={turn.id} className="group flex-col items-start gap-2">
        {thinking ? (
          <p role="status" className="flex items-center gap-2.5 py-1">
            {!turn.content ? <span aria-hidden="true" className="size-3 shrink-0 animate-pulse rounded-full bg-foreground motion-reduce:animate-none" /> : null}
            <TextShimmer>{turn.phase ? phaseLabels[turn.phase] : turn.intent ? askAiStatus[turn.intent] : "Thinking"}</TextShimmer>
          </p>
        ) : null}
        {turn.content ? (
          <MessageContent markdown streaming={turn.status === "streaming"} className="min-w-0 w-full">
            {turn.content}
          </MessageContent>
        ) : null}
        {turn.workflow === "project_scope" && turn.status === "done" ? (
          <p className="text-caption text-muted-foreground">Draft scope. David confirms the scope, price, availability and dates.</p>
        ) : null}
        {turn.view && turn.status === "done" ? (
          <AiAnswerView view={turn.view} state={turn.viewState} disabled={isStreaming} onChange={(viewState) => setTurns((previous) => previous.map((item) => item.id === turn.id ? { ...item, viewState, contextActive: true } : { ...item, contextActive: false }))} />
        ) : null}
        {turn.error ? (
          <p role="alert" className="text-caption break-words [overflow-wrap:anywhere] text-destructive">{turn.error}</p>
        ) : null}
        {turn.status === "stopped" ? <p className="text-caption text-muted-foreground">Stopped</p> : null}
        {isLast && turn.status === "done" && !isStreaming ? (
          <ul className="flex w-full flex-col gap-1 pt-1" aria-label="Suggested next questions">
            {(turn.view?.follow_ups.length ? turn.view.follow_ups : fallbackFollowUps).map((suggestion) => (
              <li key={suggestion.prompt}>
                <button
                  type="button"
                  onClick={() => messageActions.current.sendFollowUp(suggestion.prompt, turn)}
                  className="group/follow flex w-full items-start gap-2 rounded-lg py-1.5 text-left text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
                >
                  <CornerDownRight className="mt-[0.3em] size-4 shrink-0" aria-hidden="true" />
                  <span className="underline decoration-dotted decoration-1 underline-offset-[0.3em] group-hover/follow:decoration-solid">{suggestion.label}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {finished ? (
          <MessageActions
            className={cn(
              "-ml-2 flex-wrap transition-opacity duration-150",
              !isLast && "pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:focus-within:opacity-100"
            )}
          >
            {turn.content ? <CopyAction text={turn.view?.kind === "scope" ? viewTranscript(turn.view, turn.viewState) : turn.content} label="Copy answer" /> : null}
            {isLast ? (
              <MessageAction tooltip="Regenerate">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Generate a new answer to the last question"
                  disabled={isStreaming || isEditing}
                  onClick={() => messageActions.current.retry()}
                  className={iconActionClass}
                >
                  <RotateCcw aria-hidden="true" />
                </Button>
              </MessageAction>
            ) : null}
            {showSources ? (
              <Button
                type="button"
                variant="ghost"
                aria-haspopup="dialog"
                onClick={() => setSourcesTurnId(turn.id)}
                className="ml-1 h-8 gap-1.5 rounded-full border border-border px-3 text-caption text-muted-foreground hover:text-foreground"
              >
                Sources <span className="tabular-nums opacity-70">{sourceCount}</span>
              </Button>
            ) : null}
          </MessageActions>
        ) : null}
      </Message>
    )
  }), [turns, isStreaming, isEditing])

  // ChatGPT's Sources button opens the answer's sources in a sheet.
  const sourcesSheet = (
    <Drawer open={sourcesTurn !== undefined} onOpenChange={(open) => { if (!open) setSourcesTurnId(null) }} swipeDirection="down" showSwipeHandle>
      <DrawerContent className="ask-ai-sheet shadow-xl sm:mx-auto sm:max-w-lg">
        <DrawerHeader className="px-5 pt-2 text-left group-data-[swipe-axis=y]/drawer-popup:text-left">
          <DrawerTitle className="text-lg font-semibold">Sources</DrawerTitle>
        </DrawerHeader>
        <div className="min-h-0 overflow-y-auto px-5 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] text-base">
          {sourcesTurn ? <AnswerSources view={sourcesTurn.status === "done" ? sourcesTurn.view : undefined} links={sourcesTurn.sources} /> : null}
        </div>
      </DrawerContent>
    </Drawer>
  )

  // ---------- Blog-post version: the page scrolls, no persistence ----------
  if (embedded) {
    return (
      <div ref={embeddedRef} className="ask-ai-embedded my-6 flex min-w-0 flex-col rounded-lg border border-border bg-card p-3 sm:p-6">
        <h2 className="sr-only">{askAi.label}</h2>
        <p className="text-caption text-muted-foreground">
          Ask about my work and experience. A suggested question appears when this section comes into view.
        </p>
        {hasConversation ? (
          <div aria-live="polite" className="flex min-w-0 flex-col gap-6 pt-6">
            {messages}
          </div>
        ) : null}
        <div className="mt-4">{composer}</div>
        {sourcesSheet}
      </div>
    )
  }

  const header = (
    <header className="chat-header pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 bg-gradient-to-b from-background from-40% to-transparent px-[max(0.75rem,env(safe-area-inset-left))] pt-[max(0.5rem,env(safe-area-inset-top))] pb-6">
      <Button type="button" variant="ghost" size="icon" aria-label="Open menu" aria-haspopup="dialog" className={headerButtonClass} onClick={() => setMenuOpen(true)}>
        <Menu aria-hidden="true" />
      </Button>
      {hasConversation || showScope ? (
        <Button type="button" variant="ghost" size="icon" aria-label="New chat" className={headerButtonClass} onClick={newChat}>
          <SquarePen aria-hidden="true" />
        </Button>
      ) : null}
    </header>
  )

  const overlays = (
    <>
      <SiteMenu open={menuOpen} onOpenChange={setMenuOpen} onNewChat={newChat} onChooseGroup={(groupId) => openTasks(groupId)} />
      {sourcesSheet}
      {/* ChatGPT's "+" opens a bottom sheet of tools; here it holds the tasks. */}
      <Drawer open={tasksOpen} onOpenChange={setTasksOpen} swipeDirection="down" showSwipeHandle>
        <DrawerContent className="ask-ai-sheet shadow-xl sm:mx-auto sm:max-w-lg">
          {/* A native sheet header: inside a category the title becomes its
              name and a back arrow returns to the list. */}
          <DrawerHeader className="flex-row items-center gap-1 px-3 pt-2 text-left group-data-[swipe-axis=y]/drawer-popup:text-left">
            {sheetTaskGroup ? (
              <Button type="button" variant="ghost" size="icon" aria-label="All categories" className="size-10 shrink-0 rounded-full [&_svg]:size-5" onClick={() => setSheetGroup(null)}>
                <ChevronLeft aria-hidden="true" />
              </Button>
            ) : null}
            <DrawerTitle className={cn("text-lg font-semibold", !sheetTaskGroup && "px-2")}>{sheetTaskGroup?.label ?? "Start with"}</DrawerTitle>
          </DrawerHeader>
          <div className="min-h-0 overflow-y-auto px-3 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] text-base">
            <AiTaskSuggestions detailed groupId={sheetGroup} onGroupChange={setSheetGroup} onChoose={chooseTask} />
          </div>
        </DrawerContent>
      </Drawer>
    </>
  )

  if (showScope) {
    return (
      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
        {header}
        <h1 className="sr-only">Scope a project with David</h1>
        <div className="chat-column min-h-0 flex-1 overflow-y-auto pt-16 pb-6">
          <ProjectScopeForm
            onGenerate={ask}
            onCancel={() => { flushSync(() => { dispatch({ type: "closeScope" }); setShowConsentError(false) }); focusElement(inputRef.current) }}
            consent={consentNotice}
            initialProblem={composerState.scope ?? ""}
          />
        </div>
        {overlays}
      </div>
    )
  }

  // Keep one composer mounted between the welcome screen and conversation.
  // Replacing it on the first send dismisses the mobile keyboard and loses focus.
  return (
    <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
      {header}
      <h1 className="sr-only">{askAi.label}</h1>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {hasConversation ? (
          <MessageScrollerProvider defaultScrollPosition="last-anchor" scrollPreviousItemPeek={40} scrollMargin={72}>
            <MessageScroller>
              <MessageScrollerViewport aria-label="Conversation" className="chat-viewport">
                <MessageScrollerContent aria-busy={isStreaming} className="chat-column gap-6 pt-16 pb-10 sm:gap-8">
                  {turns.map((turn, index) => (
                    <MessageScrollerItem
                      key={turn.id}
                      messageId={turn.id}
                      scrollAnchor={turn.role === "user"}
                      // The new question fades in where it will stay.
                      className={isStreaming && index === turns.length - 2 ? "animate-in fade-in duration-300 motion-reduce:animate-none" : undefined}
                    >
                      {messages[index]}
                    </MessageScrollerItem>
                  ))}
                </MessageScrollerContent>
              </MessageScrollerViewport>
              <MessageScrollerButton />
            </MessageScroller>
          </MessageScrollerProvider>
        ) : null}
        <div hidden={hasConversation} className={cn("chat-welcome chat-column min-h-0 flex-1 flex-col overflow-y-auto pt-16", hasConversation ? "hidden" : "flex")}>
          <div className="flex flex-1 items-center justify-center py-6">
            <h2 className="text-balance break-words text-center text-2xl leading-tight font-semibold text-foreground">
              {workflow === "chat" ? `${askAi.title}?` : askAi.workflows[workflow].title}
            </h2>
          </div>
          {workflow === "chat" && !draft.trim() ? (
            <div className="chat-suggestions pb-3">
              <AiTaskSuggestions groupId={suggestionGroup} onGroupChange={changeSuggestionGroup} onChoose={chooseTask} />
            </div>
          ) : null}
        </div>
        <div className="chat-column relative shrink-0 pb-[max(0.5rem,env(safe-area-inset-bottom))] before:pointer-events-none before:absolute before:inset-x-0 before:-top-6 before:h-6 before:bg-gradient-to-t before:from-background before:to-transparent">
          {composer}
        </div>
      </div>
      {overlays}
    </div>
  )
}
