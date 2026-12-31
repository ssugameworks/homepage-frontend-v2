import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { tv } from "tailwind-variants";
import { useSiteSettings } from "@/entities/site-setting";
import { ROUTES } from "@/shared/config";
import { sectionColumnClass, sectionTitleClass } from "./section";

const chevron = tv({
  base: "size-5 shrink-0 text-gray-700 transition-transform duration-300",
  variants: {
    open: {
      true: "rotate-180",
      false: "",
    },
  },
  defaultVariants: {
    open: false,
  },
});

// TODO: FAQ 내용 확정 필요 (Figma memo — 실제 내용으로 채워야 함)
const FAQ_ITEMS: { question: string; answer: string | ((amount?: number) => string) }[] = [
  {
    question: "가입 대상은 어떻게 되나요?",
    answer: "숭실대학교 재학생이라면 전공과 학년에 상관없이 누구나 가입할 수 있어요.",
  },
  {
    question: "활동은 얼마나 자주 하나요?",
    answer:
      "학기 중에는 스터디와 멘토링을 정기적으로 진행하고, 방학에는 아이디어톤·MT 같은 오프라인 활동을 진행해요.",
  },
  {
    question: "회비는 얼마인가요?",
    answer: (amount) =>
      amount
        ? `학기당 ${amount.toLocaleString("ko-KR")}원이며, 군휴학생은 회비가 면제돼요.`
        : "학기마다 내고, 군휴학생은 면제돼요. 금액은 가입할 때 안내해 드려요.",
  },
];

/** 자주 묻는 질문. 한 번에 하나만 열리고, 행 어디를 눌러도 열리고 닫힌다. */
export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const baseId = useId();
  const { data: settings } = useSiteSettings();

  return (
    <section className="bg-surface-white py-20 lg:py-28" aria-label="자주 묻는 질문">
      <div className={`grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16 ${sectionColumnClass}`}>
        <div className="flex flex-col items-start gap-2">
          <h2 className={sectionTitleClass}>자주 묻는 질문</h2>
          <Link
            to={ROUTES.CONTACT}
            className="inline-flex min-h-11 items-center gap-1.5 font-medium text-body1 text-primary-600 underline-offset-4 hover:underline"
          >
            직접 문의하기
            <ArrowUpRight aria-hidden className="size-4.5" />
          </Link>
        </div>

        <ul className="flex w-full flex-col divide-y divide-gray-200">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            const panelId = `${baseId}-faq-panel-${index}`;
            const buttonId = `${baseId}-faq-button-${index}`;

            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: 질문 확정 전 placeholder가 중복됨
              <li key={index} className="group">
                <h3>
                  <button
                    type="button"
                    id={buttonId}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left lg:py-6 lg:group-first:pt-2"
                  >
                    <span className="font-medium text-primary-950 text-subheading">
                      {item.question}
                    </span>
                    <ChevronDown aria-hidden className={chevron({ open: isOpen })} />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.section
                      id={panelId}
                      aria-labelledby={buttonId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      <p className="text-pretty break-keep pr-11 pb-6 text-body1 text-gray-700 leading-relaxed">
                        {typeof item.answer === "string"
                          ? item.answer
                          : item.answer(settings?.payment?.amount)}
                      </p>
                    </motion.section>
                  ) : null}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
