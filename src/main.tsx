import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import { Toaster } from "sonner"
import { DypaiProvider } from "@dypai-ai/client-sdk/react"
import { App } from "./App"
import { dypai } from "./lib/dypai"
import { DealershipProvider } from "./lib/dealership-context"
import "./globals.css"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <DypaiProvider client={dypai}>
        <DealershipProvider>
          <App />
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "hsl(0 0% 8%)",
                border: "1px solid hsl(18 100% 55% / 0.4)",
                borderRadius: "4px",
                color: "hsl(0 0% 98%)",
                fontSize: "13px",
              },
            }}
          />
        </DealershipProvider>
      </DypaiProvider>
    </BrowserRouter>
  </StrictMode>
)
