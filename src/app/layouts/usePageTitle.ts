import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { pageMetaFor } from "@/shared/config";

/** 처음 연 페이지의 제목은 HTML에 들어 있고, 사이트 안에서 옮겨 다닐 때만 여기서 바꾼다. */
export function usePageTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = pageMetaFor(pathname).title;
  }, [pathname]);
}
