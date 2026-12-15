"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { flushSync } from "react-dom"
import { Button } from "@/components/ui/button"
import { focusElement } from "@/lib/scroll"
import { buildProjectScopeRequest, PROJECT_SCOPE_ANSWER_LIMIT, projectScopeQuestions } from "@/lib/project-scope"

// Typeform's branching and review pattern: describe the problem, then review.
// Optional details open one question at a time, without a six-question queue.
// No answers leave this form until the visitor generates the reviewed brief.
export function ProjectScopeForm({ onGenerate, onCancel, consent, initialProblem = "" }: {
  onGenerate: (request: string) => void
  onCancel: () => void
  consent: ReactNode
  initialProblem?: string
}) {
  const [answers, setAnswers] = useState<string[]>(() => projectScopeQuestions.map((_, index) => index === 0 ? initialProblem : ""))
  const [step, setStep] = useState(0)
  const [error, setError] = useState("")
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const reviewRef = useRef<HTMLHeadingElement>(null)
  const reviewing = step === projectScopeQuestions.length
  const question = projectScopeQuestions[step]
  const missing = projectScopeQuestions.map((item, index) => ({ ...item, index })).filter((item) => !answers[item.index].trim())

  useEffect(() => {
    if (reviewing) focusElement(reviewRef.current)
    else focusElement(inputRef.current)
  }, [step, reviewing])

  function goTo(next: number) {
    flushSync(() => setStep(next))
    focusElement(next === projectScopeQuestions.length ? reviewRef.current : inputRef.current)
  }

  function advance() {
    if (!reviewing) {
      if (question.required && !answers[step].trim()) return
      goTo(projectScopeQuestions.length)
      return
    }
    try {
      onGenerate(buildProjectScopeRequest(answers))
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Please review your answers.")
    }
  }

  return (
    <form className="flex min-w-0 flex-col gap-6" onSubmit={(event) => {
      event.preventDefault()
      advance()
    }}>
      <div className="flex items-center justify-between gap-2 text-caption text-muted-foreground">
        <p aria-live="polite">{!reviewing && step > 0 ? "Optional detail" : reviewing ? "2 of 2" : "1 of 2"}</p>
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>Cancel</Button>
      </div>
      <progress className="scope-progress" max={2} value={reviewing ? 2 : 1} aria-label="Project discovery progress" />
      {reviewing ? (
        <>
          <h2 ref={reviewRef} tabIndex={-1} className="text-body font-medium">Review project</h2>
          <dl className="flex min-w-0 flex-col gap-6">
            {projectScopeQuestions.map((item, index) => answers[index].trim() ? (
              <div key={item.label} className="min-w-0">
                <dt className="flex items-start justify-between gap-2 text-body font-medium">
                  {item.label}
                  <Button type="button" variant="ghost" size="sm" aria-label={`Edit: ${item.label}`} onClick={() => goTo(index)}>Edit</Button>
                </dt>
                <dd className="text-body whitespace-pre-wrap break-words text-muted-foreground">{answers[index].trim()}</dd>
              </div>
            ) : null)}
          </dl>
          {missing.length ? <details>
            <summary className="cursor-pointer text-body font-medium">Add details (optional)</summary>
            <ul className="flex flex-col gap-2">
              {missing.map((item) => <li key={item.label}><Button type="button" variant="ghost" className="h-auto w-full justify-start whitespace-normal py-2.5 text-left" onClick={() => goTo(item.index)}>{item.label}</Button></li>)}
            </ul>
          </details> : null}
          {consent}
        </>
      ) : (
        <div className="flex min-w-0 flex-col gap-6" data-focus-region>
          <label htmlFor="project-scope-answer" className="text-body font-medium">{question.label}</label>
          <div className="glass-surface rounded-2xl border border-input p-2.5 focus-within:border-ring focus-within:bg-background focus-within:ring-3 focus-within:ring-ring/20">
            <textarea
              ref={inputRef}
              id="project-scope-answer"
              value={answers[step]}
              onChange={(event) => setAnswers((current) => current.map((answer, index) => index === step ? event.target.value : answer))}
              onKeyDown={(event) => {
                if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return
                event.preventDefault()
                event.currentTarget.form?.requestSubmit()
              }}
              required={question.required}
              maxLength={PROJECT_SCOPE_ANSWER_LIMIT}
              rows={4}
              enterKeyHint="next"
              aria-describedby="project-scope-keyboard"
              className="chat-input min-h-8 max-h-48 w-full min-w-0 resize-none overflow-y-auto bg-transparent px-0.5 text-base leading-7 text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
          <span id="project-scope-keyboard" className="sr-only">Enter to continue. Shift + Enter for a new line.</span>
        </div>
      )}
      {error ? <p role="alert" className="text-caption text-destructive">{error}</p> : null}
      <div className="scope-actions flex items-center justify-between gap-2">
        <Button type="button" variant="ghost" disabled={step === 0} onClick={() => goTo(reviewing ? 0 : projectScopeQuestions.length)}>Back</Button>
        <Button type="submit" disabled={!reviewing && question.required && !answers[step].trim()}>
          {reviewing ? "Generate project brief" : step === 0 ? "Review answers" : answers[step].trim() ? "Save detail" : "Skip"}
        </Button>
      </div>
    </form>
  )
}
