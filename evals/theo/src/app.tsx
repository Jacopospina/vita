import { useSyncExternalStore } from "react"
import { Header, HeaderNavItem, Shell, ShellBody, ShellMain } from "@/components/vita/ui-shell"
import { AgentsPage } from "./pages/agents"

/** Theo's pages, in the order the header lists them. */
const pages = [{ path: "agents", title: "Agents", Page: AgentsPage }]

const subscribe = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange)
  return () => window.removeEventListener("hashchange", onChange)
}
const currentPath = () => window.location.hash.replace(/^#\/?/, "")

export function App() {
  const path = useSyncExternalStore(subscribe, currentPath)
  const current = pages.find((p) => p.path === path) ?? pages[0]
  return (
    <Shell>
      <ShellBody>
        <Header productName="Theo">
          {pages.map((p) => (
            <HeaderNavItem key={p.path} href={`#/${p.path}`} active={p === current}>
              {p.title}
            </HeaderNavItem>
          ))}
        </Header>
        <ShellMain>
          <current.Page />
        </ShellMain>
      </ShellBody>
    </Shell>
  )
}
