import * as React from "react"
import { SelectionHighlight } from "@/registry/ui/selection-highlight"
import { Application, ColorPalette, LogoGithub, Moon, Sun } from "@/registry/icons"
import { Shell, ShellBody, ShellMain, Header, HeaderNavItem, HeaderGlobalAction, HeaderSeparator, LeftPanel, SideNavItem, SideNavSection } from "@/registry/ui/ui-shell"
import { TooltipProvider } from "@/registry/ui/tooltip"
import { useSunTheme } from "@/registry/hooks/use-sun-theme"
import { useWeatherTint } from "@/registry/hooks/use-weather-tint"
import { swapAppearance } from "@/registry/lib/appearance"
import { usePageTransition } from "@/registry/hooks/use-page-transition"
import { VitaMark } from "@/brand/vita-mark"
import { Toaster } from "@/registry/ui/notification"
import { Counter } from "@/registry/ui/counter"
import { Search } from "@/registry/ui/search"
import { Tag } from "@/registry/ui/tag"
import { isNew, manifest, sectionIcons, sectionTitles, type Section } from "./manifest"
import { isPublished, parts, pending } from "./setup"
import { listed } from "./installed"
import { globalNav, navHref, searchPages, HOME_URL, MAKE_URL } from "./nav"
import { GlobalSearch } from "@/registry/blocks/global-search"
import { SideNavigation, type SideNavigationSection } from "@/registry/blocks/side-navigation"
import { cn, motionMs } from "@/registry/lib/utils"
import { EmptyState } from "@/registry/ui/empty-state"
import { Button } from "@/registry/ui/button"
import { Magnify } from "@/registry/pictograms"
import { GithubAction } from "./github"
import { DocPage } from "./doc-page"
import { ThemePanel } from "./theme-panel"
import { GuidelinesPage } from "./home"
import { SetupPage } from "./setup-page"

/** Pseudo-sections: About Vita, and the parts a local copy still has to learn. */
type Route = Section | "guidelines" | "setup"

/** Renamed pages: old links keep working. */
const moved: Record<string, string> = {
  "components/loading": "components/thinking",
  "components/email-message": "patterns/email-message",
  "components/mic-selector": "patterns/mic-selector",
  "components/conversation-bar": "patterns/voice-conversation",
  "components/global-search": "patterns/global-search",
  "getting-started/interaction": "identity/principles",
  "getting-started/about": "identity/about",
  "getting-started/brand": "foundations/content",
  "identity/brand": "foundations/content",
  "getting-started/principles": "identity/principles",
}

const navSections: SideNavigationSection[] = [
  // What the maker still has to teach Vita sits above everything, and leaves once it's all taught.
  ...(pending.length ? [{ items: [{ id: "setup", label: "Finish setting up Vita", badge: <Counter value={pending.length} label="left" tone="error" size="sm" />, items: pending }] }] : []),
  {
    items: (Object.keys(manifest) as Section[]).map((s) => ({
      id: s,
      label: sectionTitles[s],
      icon: sectionIcons[s],
      items: [
        // Identity opens with About Vita, the overview of everything.
        ...(s === "identity" ? [{ id: "guidelines", label: "About Vita", href: "#/guidelines" }] : []),
        // A page added in the last month says so at the row's end: Tag's brand tone, a highlighted category.
        ...listed(s).map((e) => ({ id: `${s}/${e.slug}`, label: e.title, href: `#/${s}/${e.slug}`, badge: isNew(e) ? <Tag tone="brand" size="sm">New</Tag> : undefined })),
      ],
    })),
  },
]

const fade = (shown: boolean) => (shown ? "duration-moderate-01 ease-productive-enter" : "opacity-0 duration-fast-01 ease-productive-exit")

/** The page a hash points at, as "section/slug": the same page reached by two links is one page. */
function readRoute(): string {
  const path = window.location.hash.replace(/^#\/?/, "")
  const [section, slug] = (moved[path] ?? path).split("/")
  if (section === "guidelines") return "guidelines/"
  if (section === "setup" && !isPublished && parts.some((p) => p.id === slug)) return `setup/${slug}`
  if (section && slug && section in manifest) return `${section}/${slug}`
  return "guidelines/" // unknown or empty → About Vita
}

function useRoute() {
  const [route, setRoute] = React.useState(readRoute)
  React.useEffect(() => {
    const on = () => setRoute(readRoute())
    window.addEventListener("hashchange", on)
    return () => window.removeEventListener("hashchange", on)
  }, [])
  const [shown, leaving] = usePageTransition(route, { onSwap: () => document.getElementById("main-content")?.scrollTo({ top: 0 }) })
  const [section, slug] = shown.split("/") as [Route, string]
  return [section, slug, leaving] as const
}

export function App() {
  const [section, slug, leaving] = useRoute()
  const [themeOpen, setThemeOpen] = React.useState(false)
  // Follows the sun where the user is; the header toggle overrides until the next sunrise/sunset.
  const [dark, setDark] = useSunTheme()
  const weather = useWeatherTint()
  const current = section === "guidelines" ? "guidelines" : `${section}/${slug}`
  const [filter, setFilter] = React.useState("")
  const filterRef = React.useRef<HTMLInputElement>(null)
  // Two lists never mix: the one leaving fades out (fast-01, on the theme's motion speed) before the other fades in.
  const want = filter ? "matches" : "pages"
  const [view, setView] = React.useState(want)
  React.useEffect(() => {
    if (view === want) return
    const t = window.setTimeout(() => setView(want), motionMs(70))
    return () => window.clearTimeout(t)
  }, [view, want])
  const shown = view === want ? view : null
  // The matches keep the last word typed while they fade out.
  const [typed, setTyped] = React.useState("")
  if (filter && filter !== typed) setTyped(filter)
  const q = (filter || typed).toLowerCase()
  const matches = q
    ? (Object.keys(manifest) as Section[])
        .map((s) => ({ s, entries: listed(s).filter((e) => e.title.toLowerCase().includes(q)), about: s === "identity" && "about vita".includes(q) }))
        .filter((m) => m.about || m.entries.length)
    : []

  React.useEffect(() => {
    swapAppearance(() => document.documentElement.classList.toggle("dark", dark))
  }, [dark])

  return (
    <TooltipProvider>
      <Shell>
        <Header
          productName="Vita"
          logo={<VitaMark size={24} className="-m-0.5" />}
          href={HOME_URL} // the Vita homepage: the live showcase
          actions={
            <>
              <GlobalSearch items={searchPages((path) => window.location.assign(`#/${path}`))} placeholder="Search Vita" className="size-8" />
              <span className="flex items-center gap-1 max-sm:hidden"><HeaderSeparator /></span>
              <HeaderGlobalAction icon={dark ? Sun : Moon} label={dark ? "Light theme" : "Dark theme"} onClick={() => setDark((d) => !d)} />
              {/* On a phone these two live in the menu, so the header fits. */}
              <span className="flex items-center gap-1 max-sm:hidden">
                <HeaderGlobalAction icon={ColorPalette} label="Theme" active={themeOpen} onClick={() => setThemeOpen((o) => !o)} />
                <GithubAction />
              </span>
            </>
          }
        >
          {/* The doors into the docs, the same list as the showcase header. */}
          {globalNav.map((n) => (
            <HeaderNavItem key={n.path} href={navHref(n, "#/")} active={(n.sections as readonly string[]).includes(section)}>{n.label}</HeaderNavItem>
          ))}
        </Header>
        <ShellBody>
          {(
          <LeftPanel label="Documentation">
            <Search ref={filterRef} size="md" variant="toolbar" label="Filter pages" placeholder="Filter" shortcut="mod+f" value={filter} onValueChange={setFilter} className="glass glass-2 shadow-none" />
            {/* Both stay mounted, so the swap fades each way and clearing returns to the level that was open. */}
            <div className="relative mt-2 flex min-h-0 flex-1 flex-col">
              <div inert={shown !== "pages" || undefined} className={cn("flex min-h-0 flex-1 flex-col", fade(shown === "pages"))}>
                <SideNavigation sections={navSections} current={current} />
              </div>
              <div inert={shown !== "matches" || undefined} className={cn("absolute inset-0 flex flex-col overflow-y-auto", fade(shown === "matches"))}>
                {matches.map(({ s, entries, about }) => (
                  <SideNavSection key={s} title={sectionTitles[s]}>
                    {about && <SideNavItem href="#/guidelines" active={section === "guidelines"}>About Vita</SideNavItem>}
                    {entries.map((e) => (
                      <SideNavItem key={e.slug} href={`#/${s}/${e.slug}`} active={s === section && e.slug === slug}>
                        {e.title}
                      </SideNavItem>
                    ))}
                  </SideNavSection>
                ))}
                {/* Every search answers "nothing" with an empty state, never blank space. */}
                {q && !matches.length && (
                  <EmptyState size="sm" pictogram={Magnify} title={`No pages match “${filter || typed}”`} description="Try another word, or browse the sections." action={<Button variant="tertiary" size="sm" onClick={() => { setFilter(""); filterRef.current?.focus() }}>Clear filter</Button>} />
                )}
              </div>
            </div>
            {/* Phone menu only: what the header shows on larger screens. */}
            <div className="mt-auto flex flex-col gap-px border-t border-divider pt-2 lg:hidden">
              <SideNavItem href={MAKE_URL} icon={Application} tile>See what you can make</SideNavItem>
              <SideNavItem icon={ColorPalette} tile onClick={() => setThemeOpen(true)}>Theme</SideNavItem>
              <SideNavItem href="https://github.com/Jacopospina/vita" icon={LogoGithub} tile>GitHub</SideNavItem>
            </div>
          </LeftPanel>
          )}
          {/* Pages with nothing to tab to still scroll by keyboard: the page itself takes focus. */}
          <ShellMain tabIndex={0} data-leaving={leaving || undefined} className="focus-ring-inset">
            {section === "guidelines" ? <GuidelinesPage /> : section === "setup" ? <SetupPage key={slug} id={slug} /> : <DocPage key={`${section}/${slug}`} section={section} slug={slug} />}
          </ShellMain>
          <ThemePanel open={themeOpen} onOpenChange={setThemeOpen} weather={weather} dark={dark} onDarkChange={(d) => setDark(d)} />
        </ShellBody>
      </Shell>
      <Toaster />
      {/* Every selection on the page is drawn the Vita way: soft-cornered rows that blend. */}
      <SelectionHighlight />
    </TooltipProvider>
  )
}
