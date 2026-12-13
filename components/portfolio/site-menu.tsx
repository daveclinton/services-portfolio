"use client"

import Link from "next/link"
import type { MouseEvent } from "react"
import { usePathname } from "next/navigation"
import { Briefcase, FolderGit2, House, MessageCircle, PenLine, SquarePen, Waypoints } from "lucide-react"
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer"
import { aiTaskGroups, askAi, site } from "@/lib/portfolio-data"
import { useOverlayLink } from "@/lib/use-back-to-close"

const links = [
  { href: "/", label: "Home", icon: House },
  { href: "/blog", section: "/writing", label: "Blog", icon: PenLine },
  { href: "/experience", label: "Experience", icon: Briefcase },
  { href: askAi.href, label: "Ask AI", icon: MessageCircle },
]

const groupIcons = [FolderGit2, Briefcase, Waypoints]

/** Ask AI opens with this task group's sheet, e.g. /ask-ai?start=hiring. */
export const ASK_AI_START_PARAM = "start"

const rowClass =
  "flex w-full items-center gap-4 rounded-xl px-3 py-3 text-left text-foreground no-underline outline-none transition-colors hover:bg-(--chat-surface) focus-visible:bg-(--chat-surface) focus-visible:ring-2 focus-visible:ring-ring/40 aria-[current=page]:bg-(--chat-surface) aria-[current=page]:font-semibold [&_svg]:size-5 [&_svg]:shrink-0"

const pillClass =
  "inline-flex h-12 items-center gap-2 rounded-full bg-primary px-5 font-semibold text-primary-foreground no-underline outline-none transition-opacity hover:opacity-90 focus-visible:ring-3 focus-visible:ring-ring/40"

// The ChatGPT Android app's side drawer: the product name at the top, a list
// of destinations with icons, a divider, shortcuts, and a filled pill pinned
// to the bottom. Here the destinations are the site's pages and the shortcuts
// are the Ask AI task groups. Inside Ask AI the pill starts a new chat and the
// shortcuts open the task sheet; elsewhere they link into Ask AI.
export function SiteMenu({ open, onOpenChange, onNewChat, onChooseGroup }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onNewChat?: () => void
  onChooseGroup?: (groupId: string) => void
}) {
  const pathname = usePathname()
  const close = () => onOpenChange(false)
  const leaveTo = useOverlayLink()
  const follow = (href: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    leaveTo(event, href)
    close()
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="left">
      <DrawerContent className="site-menu shadow-xl [--drawer-content-width:min(20rem,82vw)] sm:[--drawer-content-width:20rem]">
        <div className="flex min-h-0 flex-1 flex-col pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] text-base font-normal">
          <DrawerTitle className="px-6 pt-2 pb-4 text-2xl font-bold">{site.name}</DrawerTitle>
          <nav aria-label="Site" className="min-h-0 flex-1 overflow-y-auto px-3">
            <ul className="flex flex-col">
              {links.map(({ href, section, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className={rowClass}
                    // "page" for the exact page, "true" when inside the section (e.g. a post).
                    aria-current={pathname === href ? "page" : [href, section].some((path) => path && path !== "/" && pathname.startsWith(`${path}/`)) ? "true" : undefined}
                    onClick={follow(href)}
                  >
                    <Icon aria-hidden="true" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
            <hr className="mx-3 my-4 border-border" />
            <p className="px-3 pb-1 text-caption text-muted-foreground">Ask AI about</p>
            <ul className="flex flex-col">
              {aiTaskGroups.map((group, index) => {
                const Icon = groupIcons[index]
                const content = <><Icon aria-hidden="true" />{group.label}</>
                return (
                  <li key={group.id}>
                    {onChooseGroup ? (
                      <button type="button" className={rowClass} onClick={() => onChooseGroup(group.id)}>{content}</button>
                    ) : (
                      <Link href={`${askAi.href}?${ASK_AI_START_PARAM}=${group.id}`} className={rowClass} onClick={follow(`${askAi.href}?${ASK_AI_START_PARAM}=${group.id}`)}>{content}</Link>
                    )}
                  </li>
                )
              })}
            </ul>
          </nav>
          <div className="flex items-center justify-between gap-3 px-6 pt-4">
            {onNewChat ? (
              <button type="button" onClick={onNewChat} className={pillClass}>
                <SquarePen className="size-5" aria-hidden="true" />
                New chat
              </button>
            ) : (
              <Link href={askAi.href} onClick={follow(askAi.href)} className={pillClass}>
                <MessageCircle className="size-5" aria-hidden="true" />
                Ask AI
              </Link>
            )}
            <Link href="/privacy" className="text-caption text-muted-foreground underline underline-offset-2 hover:text-foreground" onClick={follow("/privacy")}>
              Privacy
            </Link>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
