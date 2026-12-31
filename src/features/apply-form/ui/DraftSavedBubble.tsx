import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { SpeechBubble } from "@/shared/ui";

const SHOW_AFTER_MS = 700;
const HIDE_AFTER_MS = 2400;

/**
 * 긴 답변 칸에서 새로고침해도 답이 남는다고 알려 주는 말풍선. 탭을 닫으면 지워진다.
 * 쓰는 글을 가리지 않도록 첫 줄 아래에 잠깐 떴다가 사라지고, 클릭도 막지 않는다.
 */
export function DraftSavedBubble() {
  const [visible, setVisible] = useState(false);
  const reduceMotion = useReducedMotion();
  const hidden = reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 };

  useEffect(() => {
    const show = setTimeout(() => setVisible(true), SHOW_AFTER_MS);
    const hide = setTimeout(() => setVisible(false), HIDE_AFTER_MS);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, []);

  return (
    <div
      role="status"
      className="pointer-events-none absolute inset-x-0 top-20 flex justify-center"
    >
      <AnimatePresence>
        {visible ? (
          <motion.div
            className="origin-top"
            initial={hidden}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
            // 튀어나올 때의 곡선을 뒤집어, 살짝 부풀었다가 꼬리 쪽으로 쏙 들어간다.
            exit={{ ...hidden, transition: { duration: 0.25, ease: [0.36, 0, 0.66, -0.56] } }}
            transition={{ duration: 0.45, ease: [0.34, 1.56, 0.64, 1] }}
          >
            <SpeechBubble size="sm" tail="up">
              새로고침해도 쓰던 내용이 남아요
            </SpeechBubble>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
