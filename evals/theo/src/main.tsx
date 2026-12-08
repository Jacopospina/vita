import React from "react"
import ReactDOM from "react-dom/client"
import "@fontsource-variable/google-sans-flex"
import "@fontsource-variable/google-sans-code"
import "./index.css"
import { Toaster } from "@/components/vita/notification"
import { TooltipProvider } from "@/components/vita/tooltip"
import { App } from "./app"

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <TooltipProvider>
      <App />
      <Toaster />
    </TooltipProvider>
  </React.StrictMode>,
)
