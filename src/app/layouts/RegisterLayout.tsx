import { Link, Outlet } from "react-router-dom";
import { IconLogoMark } from "@/shared/assets";
import { ROUTES } from "@/shared/config";
import { ErrorBoundary } from "@/shared/ui";
import { usePageTitle } from "./usePageTitle";

/** 가입·신청에 집중하도록 메뉴 없이 로고만 남긴다. 로고 자리는 다른 페이지의 헤더와 같다. */
export default function RegisterLayout() {
  usePageTitle();
  return (
    <div className="flex min-h-svh flex-col bg-surface-white">
      <header className="mx-auto flex h-16 w-full max-w-268 items-center px-6 lg:h-20">
        <Link
          to={ROUTES.HOME}
          aria-label="GAMEWORKS 홈"
          className="flex h-11 items-center font-bold text-[26px] text-primary-950 leading-none lg:text-3xl"
        >
          <IconLogoMark aria-hidden className="size-5.75 lg:size-6.5" />
          <span aria-hidden>AMEWORKS</span>
        </Link>
      </header>

      <main className="flex flex-1 flex-col">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>
    </div>
  );
}
