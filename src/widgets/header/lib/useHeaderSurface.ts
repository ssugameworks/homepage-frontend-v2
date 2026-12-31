import { type RefObject, useLayoutEffect, useState } from "react";

type HeaderSurface = {
  /** 헤더 뒤에 어두운 구간(`data-header-tone="dark"`)이 있으면 true */
  isDark: boolean;
  /** 맨 위에서 벗어나 내용이 로고 자리까지 올라오면 true */
  isScrolled: boolean;
};

/** 헤더 뒤를 지나는 구간에 맞춰 글자와 바탕의 톤을 정한다. 값이 바뀔 때만 다시 렌더링한다. */
export function useHeaderSurface(
  ref: RefObject<HTMLElement | null>,
  pathname: string
): HeaderSurface {
  const [surface, setSurface] = useState<HeaderSurface>({ isDark: false, isScrolled: false });

  // biome-ignore lint/correctness/useExhaustiveDependencies: 페이지가 바뀌면 어두운 구간도 바뀌므로 다시 잰다.
  useLayoutEffect(() => {
    const update = () => {
      const middle = (ref.current?.offsetHeight ?? 0) / 2;
      const isDark = [...document.querySelectorAll('[data-header-tone="dark"]')].some((section) => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= middle && bottom > middle;
      });
      const isScrolled = window.scrollY > 24;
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
