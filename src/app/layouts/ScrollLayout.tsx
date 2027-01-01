import { lazy, Suspense, useState } from "react";
import { type Location, matchPath, Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import { ROUTES } from "@/shared/config";

const Toaster = lazy(() => import("@/shared/ui/Toast").then((m) => ({ default: m.Toaster })));

/** 토스트를 띄우는 화면. 첫 화면이 sonner를 내려받지 않게, 여기에 들른 뒤부터 토스트 자리를 둔다. */
const TOAST_PATHS = [ROUTES.REGISTER, ROUTES.APPLY_FORM];

/** 주소로 바로 연 페이지는 key가 모두 "default"라서, 다른 페이지의 위치를 물려받지 않게 경로로 구분한다. */
function scrollKey({ key, pathname }: Location) {
  return key === "default" ? pathname : key;
}

/**
 * 페이지를 옮기면 맨 위에서 시작하고, 뒤로 가면 보던 자리로 돌아간다.
 * 신청을 마치고 다른 페이지로 옮겨도 토스트가 이어서 보이도록 토스트 자리도 여기에 둔다.
 */
export default function ScrollLayout() {
  const { pathname } = useLocation();
  const [needsToast, setNeedsToast] = useState(false);
  if (!needsToast && TOAST_PATHS.some((path) => matchPath(path, pathname))) setNeedsToast(true);

  return (
    <>
      <Outlet />
      <ScrollRestoration getKey={scrollKey} />
      {needsToast ? (
        <Suspense fallback={null}>
          <Toaster />
        </Suspense>
      ) : null}
    </>
  );
}
