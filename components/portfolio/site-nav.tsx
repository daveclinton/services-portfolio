"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useLayoutEffect, useState } from "react"
import { Menu, MessageCircle } from "lucide-react"
import { SiteMenu } from "@/components/portfolio/site-menu"
import { useBackToClose } from "@/lib/use-back-to-close"
import { askAi, site } from "@/lib/portfolio-data"
import { enterAdminTheme } from "@/lib/tone"

// The ChatGPT Android app's header on every page: a round menu button that
// opens the side drawer, and a round button on the right that goes to the
// assistant. The name stays top left beside the menu and goes home: people
// look there for the way back (NN/g, "Centered Logos Hurt Website Navigation").
export function SiteNav() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  useBackToClose(menuOpen, () => setMenuOpen(false))

  // The public palette is remembered, but never carried into private writing.
  useLayoutEffect(() => {
    if (!pathname.startsWith("/admin/")) return
    return enterAdminTheme()
  }, [pathname])

  return (
    <header className="site-nav">
      <nav aria-label="Site header">
        <div className="site-nav-start">
          <button type="button" className="site-nav-button" aria-label="Open menu" aria-haspopup="dialog" onClick={() => setMenuOpen(true)}>
            <Menu aria-hidden="true" />
          </button>
          <Link href="/" className="site-nav-home" aria-label={`${site.name} homepage`} aria-current={pathname === "/" ? "page" : undefined}>
            {site.name}
          </Link>
        </div>
        {pathname !== askAi.href ? (
          <Link href={askAi.href} className="site-nav-button" aria-label={askAi.label} title="Ask AI">
            <MessageCircle aria-hidden="true" />
          </Link>
        ) : null}
      </nav>
      <SiteMenu open={menuOpen} onOpenChange={setMenuOpen} />
    </header>
  )
}
