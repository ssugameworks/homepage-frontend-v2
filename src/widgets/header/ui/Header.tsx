import { useId, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { tv } from "tailwind-variants";
import { IconLogoMark } from "@/shared/assets";
import { ROUTES } from "@/shared/config";
import { GlassLayer } from "@/shared/ui";
import { NAV_ITEMS, resolveActiveItem } from "../config";
import { useHeaderSurface, useMobileMenu } from "../lib";
import type { HeaderProps } from "./Header.types";
import { MobileMenu } from "./MobileMenu";

/** 첫 구간의 배경이 화면 맨 위까지 이어지는 페이지. 헤더가 자리를 차지하지 않고 그 위에 겹친다. */
const OVERLAY_PATHS: string[] = [ROUTES.HOME, ROUTES.INTRODUCE, ROUTES.ACTIVITIES];

const header = tv({
  slots: {
    // 바탕이 없는 헤더라서, 로고와 알약 사이의 빈 곳은 아래 내용이 그대로 눌려야 한다.
    root: "pointer-events-none fixed inset-x-0 top-0 z-40 h-16 transition-colors duration-300 lg:h-20",
    logo: "pointer-events-auto flex h-11 items-center font-bold text-[26px] leading-none transition-opacity duration-300 lg:text-3xl",
    glass: "pointer-events-auto relative isolate rounded-full transition-shadow duration-300",
    mark: "flex h-11 items-center justify-center overflow-hidden transition-[width,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
    // 색을 물려받으면 헤더와 링크의 전환이 겹쳐 글자가 늦게 바뀐다. 톤마다 색을 직접 준다.
    link: "flex h-11 items-center px-5 font-medium text-base transition-colors duration-200",
    join: "ml-1.5 flex h-11 items-center rounded-full bg-primary-600 px-6 font-semibold text-base text-white transition-colors duration-200 hover:bg-primary-700",
  },
  variants: {
    isDark: {
      true: { root: "text-white", glass: "shadow-[0_12px_40px_rgba(0,0,0,0.28)]" },
      false: {
        root: "text-primary-950",
        glass: "shadow-[0_0_0_1px_rgba(0,11,26,0.06),0_8px_28px_rgba(0,11,26,0.1)]",
      },
    },
    /** 스크롤하면 큰 로고가 사라지고, 알약 안에 심볼이 대신 나타난다. */
    showLogo: {
      true: { mark: "w-0 opacity-0" },
      false: { logo: "pointer-events-none opacity-0", mark: "w-12 opacity-100" },
    },
    active: { true: {}, false: {} },
  },
  compoundVariants: [
    { isDark: true, active: false, class: { link: "text-white hover:text-primary-200" } },
    { isDark: true, active: true, class: { link: "text-primary-300" } },
    { isDark: false, active: false, class: { link: "text-primary-950 hover:text-primary-700" } },
    { isDark: false, active: true, class: { link: "text-primary-700" } },
  ],
});

const menuLine =
  "absolute left-1/2 h-[1.5px] w-4.5 -translate-x-1/2 bg-current transition-[top,rotate] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";

export function Header({ className, activeItem }: HeaderProps) {
  const location = useLocation();
  const menuId = useId();
  const rootRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { isDark, isScrolled } = useHeaderSurface(rootRef, location.pathname);
  const menu = useMobileMenu(rootRef, toggleRef, location.key);

  const currentActive = activeItem ?? resolveActiveItem(location.pathname);
  const showLogo = !isScrolled || menu.isOpen;
  const { root, logo, glass, mark, link, join } = header({ isDark, showLogo });
  const glassTone = isDark ? "dark" : "light";

  return (
    <>
      {OVERLAY_PATHS.includes(location.pathname) ? null : (
        <div aria-hidden className="h-16 lg:h-20" />
      )}
      <header ref={rootRef} className={root({ className })}>
        {/* 모바일 메뉴가 열리면 헤더 자리도 메뉴와 같은 색으로 채운다. */}
        <div
          aria-hidden
          className={`-z-10 absolute inset-0 transition-opacity duration-240 lg:hidden ${isDark ? "bg-primary-950" : "bg-surface-white"} ${menu.isOpen ? "opacity-100" : "opacity-0"}`}
        />

        <div className="mx-auto flex h-full max-w-268 items-center justify-between px-6">
          <Link
            to={ROUTES.HOME}
            aria-label="GAMEWORKS 홈"
            onClick={menu.close}
            inert={!showLogo}
            className={logo()}
          >
            <IconLogoMark aria-hidden className="size-5.75 lg:size-6.5" />
            <span aria-hidden>AMEWORKS</span>
          </Link>

          <nav
            aria-label="주요 메뉴"
            className={glass({ class: "hidden items-center p-1.5 lg:flex" })}
          >
            <GlassLayer tone={glassTone} lens="smooth" />
            <Link to={ROUTES.HOME} aria-label="GAMEWORKS 홈" inert={showLogo} className={mark()}>
              <IconLogoMark aria-hidden className="size-5.5 shrink-0" />
            </Link>
            {NAV_ITEMS.map((item) => {
              const active = currentActive === item.id;
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  className={item.primary ? join() : link({ active })}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <button
            ref={toggleRef}
            type="button"
            aria-label={menu.isOpen ? "메뉴 닫기" : "메뉴 열기"}
            aria-expanded={menu.isOpen}
            aria-controls={menuId}
            onClick={menu.toggle}
            className={glass({
              class: `size-11 cursor-pointer lg:hidden ${menu.isOpen ? "shadow-none" : ""}`,
            })}
          >
            {menu.isOpen ? null : <GlassLayer tone={glassTone} lens="smooth" />}
            <span
              className={`${menuLine} ${menu.isOpen ? "top-[21px] rotate-45" : "top-[18px]"}`}
            />
            <span
              className={`${menuLine} ${menu.isOpen ? "-rotate-45 top-[21px]" : "top-[24px]"}`}
            />
          </button>
        </div>

        <MobileMenu
          id={menuId}
          isOpen={menu.isOpen}
          isDark={isDark}
          currentActive={currentActive}
          onNavigate={menu.close}
        />
      </header>
    </>
  );
}
