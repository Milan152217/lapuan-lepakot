import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import {
    QueryClient,
    QueryClientProvider
} from "@tanstack/react-query";
import {
    ReactQueryDevtools
} from "@tanstack/react-query-devtools";

import { ApiError } from "./api";
import App from "./App";
import "./index.css";

// Configure TanStack Query
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 60_000,
            gcTime: 300_000,
            refetchOnWindowFocus: true,

            // Retry HTTP 429 and server errors
            retry: (failureCount, error) =>
                error instanceof ApiError &&
                (
                    error.status === 429 ||
                    (error.status >= 500 && error.status < 600)
                ) &&
                failureCount < 3,

            // Respect Retry-After or use exponential backoff
            retryDelay: (attempt, error) =>
                error instanceof ApiError &&
                error.retryAfter !== null
                    ? error.retryAfter * 1000
                    : Math.min(1000 * 2 ** attempt, 30_000)
        }
    }
});

createRoot(document.getElementById("root")!).render(
    <QueryClientProvider client={queryClient}>
        <HashRouter>
            <App />
        </HashRouter>

        <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
);