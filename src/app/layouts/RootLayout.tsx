import { Outlet } from "react-router-dom";
import { ErrorBoundary, LIVE_BACKDROP_PROPS } from "@/shared/ui";
import { Footer } from "@/widgets/footer";
import { Header } from "@/widgets/header";
import { usePageTitle } from "./usePageTitle";

export default function RootLayout() {
  usePageTitle();
  return (
    <div className="flex min-h-screen flex-col bg-surface-white">
      <Header />
      <main {...LIVE_BACKDROP_PROPS} className="flex flex-1 flex-col">
        {/* 페이지 콘텐츠에서 렌더링 에러가 나도 헤더/푸터는 그대로 남도록 여기서만 감싼다. */}
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
