import { trpc } from "@/lib/trpc";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink } from "@trpc/client";
import { createRoot } from "react-dom/client";
import superjson from "superjson";
import App from "./App";
import "./index.css";

const queryClient = new QueryClient();
const apiBase = ((window as Window & { PB_GALERI_API_URL?: string }).PB_GALERI_API_URL || window.__MANUS_CONFIG__?.apiUrl || window.location.origin).replace(/\/+$/, "");

const trpcClient = trpc.createClient({
  links: [httpBatchLink({
    url: \`\${apiBase}/api/trpc\`,
    transformer: superjson,
    fetch(input, init) { return globalThis.fetch(input, { ...(init ?? {}), credentials: "include" }); },
  })],
});

createRoot(document.getElementById("root")!).render(
  <trpc.Provider client={trpcClient} queryClient={queryClient}>
    <QueryClientProvider client={queryClient}><App /></QueryClientProvider>
  </trpc.Provider>
);
