import { useState } from "react";
import { Outlet } from "react-router-dom";
import type { ApplyOutletContext } from "@/pages/apply";
import { ErrorBoundary, LIVE_BACKDROP_PROPS } from "@/shared/ui";
import { Toaster } from "@/shared/ui/Toast";
import { Footer } from "@/widgets/footer";
import { Header } from "@/widgets/header";
import { FormHeader } from "./FormHeader";
import { usePageTitle } from "./usePageTitle";

/**
 * 활동을 살펴볼 때는 메뉴와 푸터를 보여 주고, 신청서를 쓰는 동안에는 로고만 남긴다.
 * 두 화면은 주소가 같아서, 어느 쪽인지는 신청 페이지가 알려 준다.
 */
export default function ApplyLayout() {
  usePageTitle();
  const [isApplying, setIsApplying] = useState(false);
  return (
    <div className="flex min-h-svh flex-col bg-surface-white">
      {isApplying ? <FormHeader /> : <Header />}
      <main {...LIVE_BACKDROP_PROPS} className="flex flex-1 flex-col">
        <ErrorBoundary>
          <Outlet context={{ isApplying, setIsApplying } satisfies ApplyOutletContext} />
        </ErrorBoundary>
      </main>
      {isApplying ? null : <Footer />}
      <Toaster />
    </div>
  );
}
