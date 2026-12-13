import { cn } from "@/lib/utils"

// Adapted from prompt-kit's PromptSuggestion (MIT), in its quiet list style:
// a full-width text row rather than a button-looking chip, so suggestions stay
// light next to the input (Nielsen Norman Group, "Designing Use-Case Prompt
// Suggestions").
function PromptSuggestion({ className, type = "button", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={cn(
        "flex w-full items-center gap-4 rounded-xl px-3 py-3 text-left text-base text-muted-foreground transition-colors outline-none select-none [-webkit-tap-highlight-color:transparent] hover:bg-(--chat-surface)/60 hover:text-foreground active:bg-(--chat-surface) focus-visible:bg-(--chat-surface)/60 focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-subtle-foreground",
        className
      )}
      {...props}
    />
  )
}

export { PromptSuggestion }
