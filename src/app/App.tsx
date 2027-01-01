import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ComponentProps, ReactNode } from "react";
import { RouterProvider } from "react-router-dom";
import { TooltipProvider } from "@/shared/ui";
import "./index.css";

type AppProvidersProps = { queryClient: QueryClient; children: ReactNode };

/** 브라우저와 빌드할 때 똑같이 감싸야 미리 그린 HTML을 이어받을 수 있다. */
export function AppProviders({ queryClient, children }: AppProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>{children}</TooltipProvider>
    </QueryClientProvider>
  );
}

type AppProps = {
  queryClient: QueryClient;
  router: ComponentProps<typeof RouterProvider>["router"];
};

export default function App({ queryClient, router }: AppProps) {
  return (
    <AppProviders queryClient={queryClient}>
      <RouterProvider router={router} />
    </AppProviders>
  );
}
