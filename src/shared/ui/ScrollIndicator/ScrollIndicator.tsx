import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tv } from "tailwind-variants";
import { smoothScrollTo, useHydrated } from "@/shared/lib";
import { GlassLayer } from "../GlassLayer";

type Mode = "down" | "up";

/** 가입 안내 구간 위에 멈출 때 남기는 간격 */
const DOCK_MARGIN = 40;
/** 떠 있을 때 화면 아래와의 간격. 버튼의 bottom-13.25와 같은 값이다. */
const FLOATING_BOTTOM = 53;

const indicator = tv({
  slots: {
    button: [
      // mobile은 히어로 안의 HeroScrollButton이 맡으므로 여기선 태블릿(md) 이상만 담당한다.
      // 열린 모바일 메뉴가 버튼을 덮도록 헤더(z-40)보다 한 층 아래에 둔다.
      "fixed right-10 bottom-13.25 z-30 hidden size-15 cursor-pointer isolate items-center justify-center rounded-full border-0 bg-transparent p-0 transition-[color,box-shadow] duration-300 md:flex",
    ],
    icon: "block transition-transform duration-300 motion-reduce:animate-none md:size-6.75",
  },
  variants: {
    mode: {
      // 최상단(down 모드) — 애니메이션으로 스크롤을 유도한다.
      down: { icon: "animate-bounce" },
      up: { icon: "rotate-180" },
    },
    /** 버튼 뒤에 어두운 구간이 있으면 true. 유리는 그대로 두고 아이콘과 그림자만 맞춘다. */
    isDark: {
      true: { button: "text-white shadow-[0_4px_16px_rgba(0,0,0,0.18)]" },
      false: {
        button:
          "text-primary-950 shadow-[0_0_0_1px_rgba(0,11,26,0.06),0_6px_20px_rgba(0,11,26,0.12)]",
      },
    },
  },
  defaultVariants: {
    mode: "down",
  },
});

/**
 * Figma 노트:
 * - [⬇ down-filled] 히어로에서 노출
 * - [⬆ top-filled] position: fixed, down-filled와 동일한 위치, 항상 노출
 *
 * 마지막 가입 안내 구간부터는 그 구간의 버튼만 보이도록,
 * absolute로 전환해 구간 바로 위에 멈춰 세운다.
 */
export function ScrollIndicator() {
  // 본문 밖에 그리므로 미리 그린 HTML에는 들어가지 않는다.
  return useHydrated() ? <FloatingButton /> : null;
}

function FloatingButton() {
  const [mode, setMode] = useState<Mode>("down");
  const [isDark, setIsDark] = useState(true);
  const [dockTop, setDockTop] = useState<number | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const button = buttonRef.current;
      const hero = document.querySelector<HTMLElement>('[aria-label="게임웍스 소개"]');
      // 버튼이 실제로 화면에 그려지는 위치(rect)를 기준으로, 그 지점이 아직 히어로
      // (어두운 배경) 안인지 이미 벗어났는지를 직접 비교한다 — 스크롤 위치와 뷰포트
      // 높이로 근사하면 버튼의 실제 화면상 위치(bottom-13.25 오프셋)와 어긋난다.
      if (hero && button) {
        const heroBottom = hero.getBoundingClientRect().bottom;
        const buttonTop = button.getBoundingClientRect().top;
        setMode(heroBottom > buttonTop ? "down" : "up");
      }

      if (button) {
        const lastCall = document.querySelector<HTMLElement>('[aria-label="가입 안내"]');
        const height = button.offsetHeight;
        const floatingTop = window.innerHeight - FLOATING_BOTTOM - height;
        const limit = lastCall
          ? lastCall.getBoundingClientRect().top - height - DOCK_MARGIN
          : floatingTop;
        const docked = floatingTop > limit;
        setDockTop(docked ? limit + y : null);

        // 지금 그려진 자리가 아니라 이번에 놓일 자리를 기준으로 본다. 한 번에 맨 아래로 내려가도 색이 맞는다.
        const middle = (docked ? limit : floatingTop) + height / 2;
        setIsDark(
          [...document.querySelectorAll('[data-header-tone="dark"]')].some((section) => {
            const rect = section.getBoundingClientRect();
            return rect.top <= middle && rect.bottom > middle;
          })
        );
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const handleClick = () => {
    smoothScrollTo(mode === "down" ? window.innerHeight : 0);
  };

  const { button, icon } = indicator({ mode, isDark });

  // 본문 밖에 그려야 Safari에서도 유리가 뒤의 본문을 굴절시킨다. LIVE_BACKDROP_PROPS 참고
  return createPortal(
    <button
      ref={buttonRef}
      type="button"
      onClick={handleClick}
      aria-label={mode === "down" ? "아래로 스크롤" : "맨 위로 이동"}
      style={dockTop !== null ? { position: "absolute", top: dockTop, bottom: "auto" } : undefined}
      className={button()}
    >
      <GlassLayer tone={isDark ? "clear" : "lightClear"} />
      <ChevronDown className={icon()} />
    </button>,
    document.body
  );
}
