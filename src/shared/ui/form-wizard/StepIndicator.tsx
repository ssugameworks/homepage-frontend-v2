import { clamp } from "es-toolkit";
import { tv } from "tailwind-variants";

type StepIndicatorProps = {
  step: number;
  total: number;
  className?: string;
};

const root = tv({ base: "h-1 w-full overflow-hidden rounded-full bg-gray-200" });

/** 얼마나 남았는지 보여 주는 막대. 숫자는 제목 옆에서 따로 보여 준다. */
export function StepIndicator({ step, total, className }: StepIndicatorProps) {
  const safeTotal = total > 0 ? total : 1;
  const safeStep = clamp(step, 0, safeTotal);

  return (
    <div
      role="progressbar"
      aria-label="진행 단계"
      aria-valuemin={0}
      aria-valuemax={safeTotal}
      aria-valuenow={safeStep}
      aria-valuetext={`${safeTotal}단계 중 ${safeStep}단계`}
      className={root({ className })}
    >
      <div
        className="h-full rounded-full bg-primary-600 transition-[width] duration-300 ease-out motion-reduce:transition-none"
        style={{ width: `${(safeStep / safeTotal) * 100}%` }}
      />
    </div>
  );
}
