import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { tv } from "tailwind-variants";
import { NAV_ITEMS, type NavItemId } from "../config";

const EASE = [0.32, 0.72, 0, 1] as const;

const link = tv({
  base: "flex min-h-13 items-center font-semibold text-[28px] leading-tight tracking-dense",
  variants: {
    isDark: { true: "", false: "" },
    active: { true: "", false: "" },
  },
  compoundVariants: [
    { isDark: false, active: true, class: "text-primary-600" },
    { isDark: true, active: true, class: "text-primary-300" },
  ],
});

type MobileMenuProps = {
  id: string;
  isOpen: boolean;
  isDark: boolean;
  currentActive: NavItemId | null;
  onNavigate: () => void;
};

/** 헤더 바로 아래를 채우는 전체 화면 메뉴. 바탕이 먼저 펼쳐지고 항목이 차례로 따라온다. */
export function MobileMenu({ id, isOpen, isDark, currentActive, onNavigate }: MobileMenuProps) {
  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isOpen ? (
          <motion.nav
            key="mobile-menu"
            id={id}
            aria-label="모바일 주요 메뉴"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            className={`pointer-events-auto absolute inset-x-0 top-full h-[calc(100dvh-100%)] overflow-y-auto px-10 pt-6 pb-10 lg:hidden ${isDark ? "bg-primary-950" : "bg-surface-white"}`}
          >
            <ul className="flex flex-col gap-1">
              {NAV_ITEMS.map((item, index) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: EASE, delay: 0.06 + index * 0.04 }}
                >
                  <Link
                    to={item.to}
                    onClick={onNavigate}
                    aria-current={currentActive === item.id ? "page" : undefined}
                    className={link({ isDark, active: currentActive === item.id })}
                  >
                    {item.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </MotionConfig>
  );
}
