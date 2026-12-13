"use client"

import { useEffect, useRef } from "react"
import { Briefcase, ChevronRight, FolderGit2, Waypoints } from "lucide-react"
import { PromptSuggestion } from "@/components/prompt-kit/prompt-suggestion"
import { aiTaskGroups } from "@/lib/portfolio-data"
import type { ChatWorkflow } from "@/lib/ai-client"
import { focusElement } from "@/lib/scroll"
import { cn } from "@/lib/utils"

const icons = [FolderGit2, Briefcase, Waypoints]

// ChatGPT's tool picker: categories first, then only the chosen category's
// prompts. The way back lives with the parent, as in ChatGPT: the mode chip's
// close button in the composer, or the sheet's back arrow. With `detailed`
// (the "+" sheet) each row adds a one line description under its label.
// NN/g: https://www.nngroup.com/articles/progressive-disclosure/
export function AiTaskSuggestions({ groupId, onGroupChange, onChoose, detailed = false }: {
  groupId: string | null
  onGroupChange: (groupId: string | null) => void
  onChoose: (workflow: ChatWorkflow, prompt: string) => void
  detailed?: boolean
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const focusGroup = useRef(false)
  const group = aiTaskGroups.find((item) => item.id === groupId)
  const Icon = icons[group ? aiTaskGroups.indexOf(group) : 0]
  useEffect(() => {
    if (focusGroup.current) focusElement(sectionRef.current)
    focusGroup.current = false
  }, [groupId])
  function changeGroup(next: string | null) {
    focusGroup.current = true
    onGroupChange(next)
  }
  const row = (label: string, description: string) => (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="text-foreground/90">{label}</span>
      {detailed ? <span className="text-caption text-muted-foreground">{description}</span> : null}
    </span>
  )
  return (
    <section ref={sectionRef} tabIndex={-1} aria-label={group ? `${group.label} prompts` : "Choose a starting point"} className="outline-none">
      <ul key={group?.id ?? "categories"} className={cn("flex min-w-0 flex-col animate-in fade-in slide-in-from-bottom-1 duration-200 motion-reduce:animate-none", detailed ? "gap-0.5" : "gap-0")}>
        {group ? group.tasks.map((task) => (
          <li key={task.label}>
            <PromptSuggestion onClick={() => onChoose(task.workflow, task.prompt)}>
              <Icon aria-hidden="true" />
              {row(task.label, task.description)}
            </PromptSuggestion>
          </li>
        )) : aiTaskGroups.map((item, index) => {
          const CategoryIcon = icons[index]
          return (
            <li key={item.id}>
              <PromptSuggestion onClick={() => changeGroup(item.id)}>
                <CategoryIcon aria-hidden="true" />
                {row(item.label, item.description)}
                {detailed ? <ChevronRight className="ml-auto" aria-hidden="true" /> : null}
              </PromptSuggestion>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
