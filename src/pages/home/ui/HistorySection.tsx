import NumberFlow from "@number-flow/react";
import { useEffect, useState } from "react";
import { useInView } from "@/shared/lib";
import { sectionColumnClass, sectionTitleClass } from "./section";

const STATS = [
  { value: 25, suffix: "년", label: "역사" },
  { value: 160, suffix: "명+", label: "누적 부원 수" },
  { value: 30, suffix: "개+", label: "프로그램" },
] as const;

/** 항목 간 카운트업 시작 시점 간격 — 왼쪽부터 차례로 시작하게 만든다. */
const STAGGER_MS = 200;

/** 믿을 만한 곳인지 숫자로 보여 준다. 숫자는 소개 문장보다 커지지 않게 한다. */
export function HistorySection() {
  const { ref, inView } = useInView<HTMLDivElement>();

  return (
    <section className="bg-surface-white py-20 lg:py-28" aria-label="게임웍스가 걸어온 시간">
      <div className={sectionColumnClass}>
        <h2 className={sectionTitleClass}>함께 걸어온 시간</h2>

        <div ref={ref} className="mt-8 grid grid-cols-3 gap-4 md:gap-8 lg:mt-12">
          {STATS.map((stat, index) => (
            <StatItem key={stat.label} {...stat} start={inView} delayMs={index * STAGGER_MS} />
          ))}
        </div>
      </div>
    </section>
  );
}

function StatItem({
  value,
  suffix,
  label,
  start,
  delayMs,
}: {
  value: number;
  suffix: string;
  label: string;
  start: boolean;
  delayMs: number;
}) {
  // start가 true여도 delayMs만큼 기다렸다가 카운트업을 시작해, 항목이 순서대로 돈다.
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!start) return;
    const timer = setTimeout(() => setActive(true), delayMs);
    return () => clearTimeout(timer);
  }, [start, delayMs]);

  return (
    <div className="flex flex-col">
      <p className="whitespace-nowrap font-bold text-primary-600 tracking-dense">
        <NumberFlow
          value={active ? value : 0}
          transformTiming={{ duration: 1200, easing: "cubic-bezier(0.33, 1, 0.68, 1)" }}
          className="text-3xl leading-tight md:text-5xl lg:text-hero"
        />
        <span className="text-lg md:text-2xl lg:text-heading2">{suffix}</span>
      </p>
      <p className="text-body2 text-gray-700 md:text-body1">{label}</p>
    </div>
  );
}
