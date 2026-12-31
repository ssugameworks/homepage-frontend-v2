import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import { tv } from "tailwind-variants";

export type FieldHintState = "default" | "success" | "error";

export type FieldHintProps = {
  /** 상위 input/textarea의 `aria-describedby`가 가리키는 id. */
  id?: string;
  state?: FieldHintState;
  children?: ReactNode;
};

const hint = tv(
  {
    base: "pt-2 text-body2",
    variants: {
      state: {
        default: "text-gray-700",
        success: "font-medium text-primary-600",
        error: "text-accent-red",
      },
    },
    defaultVariants: {
      state: "default",
    },
  },
  { twMerge: false }
);

/** TextField/TextArea 하단 도움말/에러 메시지. */
export function FieldHint({ id, state = "default", children }: FieldHintProps) {
  return (
    <AnimatePresence>
      {children ? (
        <motion.div
          key="hint"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className="overflow-hidden"
        >
          <motion.p
            id={id}
            initial={{ y: -4 }}
            animate={{ y: 0 }}
            exit={{ y: -4 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className={hint({ state })}
          >
            {children}
          </motion.p>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
