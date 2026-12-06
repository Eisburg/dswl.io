import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./index.css"
import App from "./App.tsx"
import { HideSpoilersProvider } from "@/hooks/use-hide-spoilers"
import { applyPrimaryColor, readPrimaryColor } from "@/lib/primary-color"

applyPrimaryColor(readPrimaryColor())

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HideSpoilersProvider>
      <App />
    </HideSpoilersProvider>
  </StrictMode>
)
