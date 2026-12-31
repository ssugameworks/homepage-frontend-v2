import type { HTMLAttributes } from "react";

/**
 * 하나만 고르는 선택지. 칸을 따로 떼면 여러 개를 고르는 Checkbox처럼 보이므로,
 * 선으로만 나눈 한 목록으로 묶는다.
 */
export function RadioGroup(props: Omit<HTMLAttributes<HTMLDivElement>, "role" | "className">) {
  return (
    <div
      role="radiogroup"
      className="divide-y divide-gray-200 border-gray-200 border-y"
      {...props}
    />
  );
}
