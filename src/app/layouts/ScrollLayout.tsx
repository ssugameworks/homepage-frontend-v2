import { type Location, Outlet, ScrollRestoration } from "react-router-dom";

/** 주소로 바로 연 페이지는 key가 모두 "default"라서, 다른 페이지의 위치를 물려받지 않게 경로로 구분한다. */
function scrollKey({ key, pathname }: Location) {
  return key === "default" ? pathname : key;
}

/** 페이지를 옮기면 맨 위에서 시작하고, 뒤로 가면 보던 자리로 돌아간다. */
export default function ScrollLayout() {
  return (
    <>
      <Outlet />
      <ScrollRestoration getKey={scrollKey} />
    </>
  );
}
