import { type RefObject, useEffect, useState } from "react";

/** Tailwind lg. 이 너비부터는 데스크톱 메뉴가 보인다. */
const DESKTOP_QUERY = "(min-width: 64rem)";

/**
 * 모바일 메뉴의 열림 상태와 키보드 동작.
 * 여닫는 버튼이 헤더에 그대로 있어서, 초점은 rootRef 안에서만 돌고 닫으면 버튼에 남는다.
 */
export function useMobileMenu(
  rootRef: RefObject<HTMLElement | null>,
  toggleRef: RefObject<HTMLButtonElement | null>,
  locationKey: string
) {
  // 열었을 때의 위치를 기억해 두면, 뒤로 가기로 페이지가 바뀌어도 메뉴가 저절로 닫힌다.
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const isOpen = openedAt === locationKey;

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenedAt(null);
        toggleRef.current?.focus();
      }
      if (event.key !== "Tab") return;

      const items = [
        ...(rootRef.current?.querySelectorAll<HTMLElement>("a[href], button") ?? []),
      ].filter((element) => element.getClientRects().length > 0);
      const index = items.indexOf(document.activeElement as HTMLElement);
      const next = event.shiftKey ? index - 1 : index + 1;
      if (index !== -1 && next >= 0 && next < items.length) return;
      event.preventDefault();
      items.at(event.shiftKey ? -1 : 0)?.focus();
    };

    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onDesktop = () => setOpenedAt(null);

    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onDesktop);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onDesktop);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, rootRef, toggleRef]);

  return {
    isOpen,
    close: () => setOpenedAt(null),
    toggle: () => setOpenedAt(isOpen ? null : locationKey),
  };
}
