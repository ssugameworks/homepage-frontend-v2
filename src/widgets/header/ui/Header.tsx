import { useId, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { tv } from "tailwind-variants";
import { IconLogoMark } from "@/shared/assets";
import { ROUTES } from "@/shared/config";
import { NAV_ITEMS, resolveActiveItem } from "../config";
import { useHeaderSurface, useMobileMenu } from "../lib";
import type { HeaderProps } from "./Header.types";
import { MobileMenu } from "./MobileMenu";

/** 첫 화면이 어두운 히어로인 페이지. 헤더가 자리를 차지하지 않고 히어로 위에 겹친다. */
const HERO_PATHS: string[] = [ROUTES.HOME, ROUTES.INTRODUCE];

const header = tv({
  slots: {
    root: "fixed inset-x-0 top-0 z-40 h-14 transition-colors duration-300",
    // 바탕은 따로 깐다. 헤더 자체에 backdrop-filter를 주면 안쪽 메뉴가 화면 전체로 펼쳐지지 못한다.
    material:
      "-z-10 absolute inset-0 backdrop-blur-xl backdrop-saturate-180 transition-[background-color,opacity] duration-300",
    link: "flex h-14 items-center px-4.5 text-[15px] transition-colors duration-200",
    join: "ml-3 flex h-8.5 items-center rounded-full bg-primary-600 px-4.5 font-medium text-[15px] text-white transition-colors duration-200 hover:bg-primary-700",
  },
  variants: {
    isDark: {
      true: { root: "text-white", material: "bg-primary-950/70" },
      false: { root: "text-primary-950", material: "bg-surface-white/85" },
    },
    /** 맨 위에서는 바탕 없이 히어로나 페이지에 그대로 얹힌다. */
    showMaterial: {
      true: { material: "opacity-100" },
      false: { material: "opacity-0" },
    },
    active: { true: {}, false: {} },
  },
  compoundVariants: [
    { isDark: true, active: false, class: { link: "text-white/85 hover:text-white" } },
    { isDark: true, active: true, class: { link: "text-primary-300" } },
    { isDark: false, active: false, class: { link: "text-primary-950/80 hover:text-primary-950" } },
    { isDark: false, active: true, class: { link: "text-primary-700" } },
  ],
});

const menuLine =
  "absolute left-1/2 h-[1.5px] w-5.5 -translate-x-1/2 bg-current transition-[top,rotate] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";

export function Header({ className, activeItem }: HeaderProps) {
  const location = useLocation();
  const menuId = useId();
  const rootRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { isDark, isScrolled } = useHeaderSurface(rootRef, location.pathname);
  const menu = useMobileMenu(rootRef, toggleRef, location.key);

  const currentActive = activeItem ?? resolveActiveItem(location.pathname);
  const { root, material, link, join } = header({ isDark, showMaterial: isScrolled });

  return (
    <>
      {HERO_PATHS.includes(location.pathname) ? null : <div aria-hidden className="h-14" />}
      <header ref={rootRef} className={root({ className })}>
        <div aria-hidden className={material()} />
        {/* 메뉴가 열리면 바도 메뉴와 같은 불투명한 색이 된다. */}
        <div
          aria-hidden
          className={`-z-10 absolute inset-0 transition-opacity duration-240 lg:hidden ${isDark ? "bg-primary-950" : "bg-surface-white"} ${menu.isOpen ? "opacity-100" : "opacity-0"}`}
        />

        <div className="mx-auto flex h-full max-w-268 items-center justify-between px-6">
          <Link
            to={ROUTES.HOME}
            aria-label="GAMEWORKS 홈"
            onClick={menu.close}
            className="flex h-14 items-center font-bold text-[23px] leading-none"
          >
            <IconLogoMark aria-hidden className="size-5" />
            <span aria-hidden>AMEWORKS</span>
          </Link>

          <nav aria-label="주요 메뉴" className="-mr-0.5 hidden items-center lg:flex">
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
            className="-mr-4.25 relative size-14 cursor-pointer lg:hidden"
          >
            <span
              className={`${menuLine} ${menu.isOpen ? "top-[27px] rotate-45" : "top-[23px]"}`}
            />
            <span
              className={`${menuLine} ${menu.isOpen ? "-rotate-45 top-[27px]" : "top-[31px]"}`}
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
