import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { tv } from "tailwind-variants";
import { IconLogoMark, IconMenuBar, IconMenuClose } from "@/shared/assets";
import { ROUTES } from "@/shared/config";
import { GlassLayer } from "@/shared/ui";
import type { HeaderProps, NavItemId } from "./Header.types";

const header = tv({
  slots: {
    bar: "fixed inset-x-0 top-0 z-40 w-full transition-colors duration-200",
    // 글자 크기를 navLink에 두면 tv가 text-subheading을 색상으로 보고 활성 색상과 병합해 지운다.
    nav: "relative isolate flex shrink-0 items-start rounded-full border border-solid p-2.5 text-subheading",
  },
  variants: {
    overHero: {
      true: {
        bar: "bg-transparent text-logo",
        nav: "border-transparent shadow-[0_12px_40px_rgba(0,0,0,0.28)]",
      },
      false: {
        bar: "bg-surface-white text-primary-950 shadow-[0_1px_0_var(--color-gray-200)]",
        nav: "border-gray-200 bg-white",
      },
    },
  },
});

const navLink = tv({
  base: "flex items-center justify-center rounded-full px-6 font-medium leading-tight tracking-dense whitespace-nowrap transition-colors",
  variants: {
    overHero: { true: "hover:text-primary-200", false: "hover:text-primary-600" },
    active: { true: "", false: "" },
  },
  compoundVariants: [
    { overHero: true, active: true, class: "text-primary-200" },
    { overHero: false, active: true, class: "text-primary-600" },
  ],
});

/** 첫 화면이 어두운 히어로인 페이지. 헤더가 히어로 위에 투명하게 겹친다. */
const HERO_PATHS: string[] = [ROUTES.HOME, ROUTES.INTRODUCE];

/** 히어로(화면 높이만큼)가 아직 헤더 아래에 있으면 true. */
function useOverHero(hasHero: boolean, barHeight: number) {
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    if (!hasHero) return;
    const update = () => setPastHero(window.scrollY > window.innerHeight - barHeight);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [hasHero, barHeight]);

  return hasHero && !pastHero;
}

const NAV_ITEMS: { id: NavItemId; label: string; to: string }[] = [
  { id: "introduce", label: "소개", to: ROUTES.INTRODUCE },
  { id: "activities", label: "활동", to: ROUTES.ACTIVITIES },
  { id: "members", label: "임원진", to: ROUTES.MEMBERS },
  { id: "join", label: "가입", to: ROUTES.REGISTER },
  { id: "contact", label: "문의", to: ROUTES.CONTACT },
];

function resolveActiveItem(pathname: string): NavItemId | null {
  const match = NAV_ITEMS.find(
    (item) => pathname === item.to || pathname.startsWith(`${item.to}/`)
  );
  return match?.id ?? null;
}

export function Header({ className, activeItem }: HeaderProps) {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const currentActive = activeItem ?? resolveActiveItem(location.pathname);

  const barRef = useRef<HTMLElement>(null);
  const [barHeight, setBarHeight] = useState(0);

  const hasHero = HERO_PATHS.includes(location.pathname);
  const overHero = useOverHero(hasHero, barHeight);
  const { bar, nav } = header({ overHero });

  useLayoutEffect(() => {
    const el = barRef.current;
    if (!el) return;

    const updateHeight = () => setBarHeight(el.offsetHeight);
    updateHeight();

    const observer = new ResizeObserver(updateHeight);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      {hasHero ? null : <div aria-hidden style={{ height: barHeight }} />}
      <header ref={barRef} className={bar({ className })}>
        {/* Desktop */}
        <div className="mx-auto hidden w-full max-w-360 items-center justify-between px-20 py-3.75 lg:flex">
          <Link to={ROUTES.HOME} className="flex shrink-0 items-center overflow-hidden px-1 py-1.5">
            <span className="relative size-6.5 shrink-0 overflow-clip">
              <IconLogoMark aria-hidden className="absolute inset-0 block size-full max-w-none" />
            </span>
            <span className="flex flex-col justify-center text-center font-bold text-3xl leading-tight whitespace-nowrap">
              AMEWORKS
            </span>
          </Link>

          <nav aria-label="주요 메뉴" className={nav()}>
            {overHero ? <GlassLayer tone="dark" /> : null}
            {NAV_ITEMS.map((item) => {
              const isActive = currentActive === item.id;
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  className={navLink({ active: isActive, overHero })}
                  aria-current={isActive ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Mobile bar — 로고 크기는 데스크톱 바와 맞추되, 높이는 고정값을 써서 메뉴를 열었을 때(아래 오버레이 상단 바)와
            로고 위치가 어긋나지 않게 한다. */}
        <div className="flex h-16 w-full items-center justify-between px-6 lg:hidden">
          <Link to={ROUTES.HOME} className="flex items-center overflow-hidden px-1 py-1.5">
            <span className="relative size-6.5 shrink-0 overflow-clip">
              <IconLogoMark aria-hidden className="absolute inset-0 block size-full max-w-none" />
            </span>
            <span className="flex flex-col justify-center text-center font-bold text-3xl leading-tight whitespace-nowrap">
              AMEWORKS
            </span>
          </Link>

          <button
            type="button"
            className="relative -m-1.5 flex size-11 shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0"
            aria-label="메뉴 열기"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setMenuOpen(true)}
          >
            <IconMenuBar aria-hidden className="block size-8 max-w-none" />
          </button>
        </div>

        {/* Mobile menu overlay */}
        <AnimatePresence>
          {menuOpen ? (
            <motion.div
              key="mobile-menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              id={menuId}
              className="fixed inset-0 z-50 flex flex-col bg-surface-white text-primary-950 lg:hidden"
              role="dialog"
              aria-modal="true"
              aria-label="모바일 메뉴"
            >
              <div className="flex h-16 w-full items-center justify-between px-6">
                <Link
                  to={ROUTES.HOME}
                  aria-label="GAMEWORKS"
                  className="flex items-center overflow-hidden px-1 py-1.5"
                  onClick={() => setMenuOpen(false)}
                >
                  <span className="relative size-6.5 shrink-0 overflow-clip">
                    <IconLogoMark
                      aria-hidden
                      className="absolute inset-0 block size-full max-w-none"
                    />
                  </span>
                </Link>
                <button
                  type="button"
                  className="relative -m-1.5 flex size-11 shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0"
                  aria-label="메뉴 닫기"
                  onClick={() => setMenuOpen(false)}
                >
                  <IconMenuClose aria-hidden className="block size-4 max-w-none" />
                </button>
              </div>

              <nav
                aria-label="모바일 주요 메뉴"
                className="mt-6.25 flex w-full flex-col gap-4 px-6 pb-6"
              >
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.id}
                    to={item.to}
                    className="relative flex h-7 w-full items-center justify-end px-2.5 py-1.5"
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className="absolute top-0 right-0 left-0 font-bold text-body1 leading-normal">
                      {item.label}
                    </span>
                    <span className="relative flex h-3 w-1.75 shrink-0 items-center justify-center text-gray-700">
                      <ChevronRight aria-hidden className="block size-full max-w-none" />
                    </span>
                  </Link>
                ))}
              </nav>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>
    </>
  );
}
