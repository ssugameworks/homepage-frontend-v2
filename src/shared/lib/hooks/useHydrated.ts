import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * 미리 그린 HTML과 똑같이 그려야 하는 첫 렌더링에서만 false다.
 * 화면 위치나 브라우저 종류처럼 빌드할 때 알 수 없는 값을 쓰는 곳에서 확인한다.
 */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
