"use client"

import { useEffect, useRef } from "react"
import { Briefcase, ChevronRight, FolderGit2, Waypoints } from "lucide-react"
import { PromptSuggestion } from "@/components/prompt-kit/prompt-suggestion"
import { aiTaskGroups } from "@/lib/portfolio-data"
import type { ChatWorkflow } from "@/lib/ai-client"
import { focusElement } from "@/lib/scroll"

const icons = [FolderGit2, Briefcase, Waypoints]

// ChatGPT's tool picker: categories first, then only the chosen category's
// prompts. The way back lives with the parent, as in ChatGPT: the mode chip's
// close button in the composer, or the sheet's back arrow.
// NN/g: https://www.nngroup.com/articles/progressive-disclosure/
export function AiTaskSuggestions({ groupId, onGroupChange, onChoose }: {
  groupId: string | null
  onGroupChange: (groupId: string | null) => void
  onChoose: (workflow: ChatWorkflow, prompt: string) => void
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
  return (
    <section ref={sectionRef} tabIndex={-1} aria-label={group ? `${group.label} prompts` : "Choose a starting point"} className="outline-none">
      <ul key={group?.id ?? "categories"} className="flex min-w-0 flex-col gap-0 animate-in fade-in slide-in-from-bottom-1 duration-200 motion-reduce:animate-none">
        {group ? group.tasks.map((task) => (
          <li key={task.label}>
            <PromptSuggestion onClick={() => onChoose(task.workflow, task.prompt)}>
              <Icon aria-hidden="true" />
              <span className="min-w-0 flex-1 text-foreground/90">{task.label}</span>
            </PromptSuggestion>
          </li>
        )) : aiTaskGroups.map((item, index) => {
          const CategoryIcon = icons[index]
          return (
            <li key={item.id}>
              <PromptSuggestion onClick={() => changeGroup(item.id)}>
                <CategoryIcon aria-hidden="true" />
                <span className="min-w-0 flex-1 text-foreground/90">{item.label}</span>
                <ChevronRight className="ml-auto" aria-hidden="true" />
              </PromptSuggestion>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
