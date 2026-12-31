import { Outlet } from "react-router-dom";
import { ErrorBoundary } from "@/shared/ui";
import { Toaster } from "@/shared/ui/Toast";
import { FormHeader } from "./FormHeader";
import { usePageTitle } from "./usePageTitle";

/** 가입에 집중하도록 메뉴와 푸터 없이 로고만 남긴다. */
export default function RegisterLayout() {
  usePageTitle();
  return (
    <div className="flex min-h-svh flex-col bg-surface-white">
      <FormHeader />
      <main className="flex flex-1 flex-col">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>
      <Toaster />
    </div>
  );
}
