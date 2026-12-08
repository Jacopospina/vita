import React from "react"
import ReactDOM from "react-dom/client"
import { bootAppearance, guardHotStyleUpdates } from "@/registry/lib/appearance"
import "@fontsource-variable/google-sans-flex"
import "@fontsource-variable/google-sans-code"
import "@fontsource-variable/inter"
import "@fontsource/ibm-plex-sans/400.css"
import "@fontsource/ibm-plex-sans/500.css"
import "@fontsource/ibm-plex-sans/600.css"
import "@fontsource/ibm-plex-sans/700.css"
import "@fontsource/ibm-plex-mono/400.css"
import "@fontsource/ibm-plex-mono/500.css"
import "@/styles/vita.css"
import { watchTheme } from "./measure"
import { Specimen } from "./Specimen"

// Transitions stay off until fonts and layout settle, so nothing glides in from its pre-layout position.
bootAppearance()
guardHotStyleUpdates(import.meta.hot)
// Every readout re-reads when theme.css is saved, the theme flips or a font arrives.
watchTheme(import.meta.hot)

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Specimen />
  </React.StrictMode>,
)
