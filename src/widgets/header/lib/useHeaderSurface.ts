import { type RefObject, useLayoutEffect, useState } from "react";
import { ROUTES } from "@/shared/config";
import { useHydrated } from "@/shared/lib";

type HeaderSurface = {
  /** 헤더 뒤에 어두운 구간(`data-header-tone="dark"`)이 있으면 true */
  isDark: boolean;
  /** 맨 위에서 벗어나 내용이 로고 자리까지 올라오면 true */
  isScrolled: boolean;
};

/** 이만큼 내려가면 내용이 로고 자리까지 올라온다. */
const SCROLLED_Y = 24;

/** 첫 구간이 어두운 페이지. 미리 그린 HTML에서도 헤더 글자가 읽히게 한다. */
const DARK_START_PATHS: string[] = [ROUTES.HOME, ROUTES.INTRODUCE];

/** 헤더 뒤를 지나는 구간에 맞춰 글자와 바탕의 톤을 정한다. 값이 바뀔 때만 다시 렌더링한다. */
export function useHeaderSurface(
  ref: RefObject<HTMLElement | null>,
  pathname: string
): HeaderSurface {
  const hydrated = useHydrated();
  // 스크롤된 채 다른 레이아웃으로 옮기면 헤더가 새로 만들어진다. 이때 심볼이 다시 나타나지 않고
  // 맨 위로 올라가며 사라지기만 하도록, 처음부터 지금 위치에 맞춘다.
  const [surface, setSurface] = useState<HeaderSurface>(() => ({
    isDark: DARK_START_PATHS.includes(pathname),
    isScrolled: hydrated && window.scrollY > SCROLLED_Y,
  }));

  // biome-ignore lint/correctness/useExhaustiveDependencies: 페이지가 바뀌면 어두운 구간도 바뀌므로 다시 잰다.
  useLayoutEffect(() => {
    const update = () => {
      const middle = (ref.current?.offsetHeight ?? 0) / 2;
      const isDark = [...document.querySelectorAll('[data-header-tone="dark"]')].some((section) => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= middle && bottom > middle;
      });
      const isScrolled = window.scrollY > SCROLLED_Y;
      setSurface((prev) =>
        prev.isDark === isDark && prev.isScrolled === isScrolled ? prev : { isDark, isScrolled }
      );
    };

    update();
    // 페이지나 데이터가 늦게 들어와 구간이 밀려도 맞춘다.
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ref, pathname]);

  return surface;
}
