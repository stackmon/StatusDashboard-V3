import { ScaleLoadingSpinner } from "@telekom/scale-components-react";
import { Suspense } from "react";
import { OIDCProvider } from "./Components/Auth";
import { AppErrorBoundary } from "./Components/ErrorBoundary";
import { PwaUpdate } from "./Components/Pwa/PwaUpdate";
import { BrowserRouter } from "./Components/Router";
import { Toaster } from "./Components/Ui/Toast";
import { Layout } from "./Pages";
import { StatusContext } from "./Services/Status";

/**
 * @author Aloento
 * @since 1.0.0
 * @version 1.1.0
 */
export function App() {
  return (
    <AppErrorBoundary variant="root">
      <BrowserRouter>
        <PwaUpdate />

        <OIDCProvider>
          <AppErrorBoundary variant="data">
            <Suspense fallback={<ScaleLoadingSpinner />}>
              <StatusContext>
                <Layout />
              </StatusContext>
            </Suspense>
          </AppErrorBoundary>
        </OIDCProvider>

        <Toaster />
      </BrowserRouter>
    </AppErrorBoundary>
  )
}
