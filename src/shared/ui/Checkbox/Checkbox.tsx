import type { InputHTMLAttributes, ReactNode } from "react";
import { tv } from "tailwind-variants";
import { IconCheckmark } from "@/shared/assets";
import { choiceRowClass } from "../questionTitle";

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: ReactNode;
  /** 선택지처럼 테두리가 있는 한 줄로 보여 준다. */
  row?: boolean;
};

const label = tv({
  base: [
    "group flex cursor-pointer items-center gap-3",
    "has-disabled:cursor-not-allowed has-disabled:opacity-50",
  ],
  variants: { row: { true: choiceRowClass } },
});

export function Checkbox({ label: labelText, row, className, ...rest }: CheckboxProps) {
  return (
    <label className={label({ row, className })}>
      <span className="relative size-5 shrink-0">
        <input type="checkbox" className="peer sr-only" {...rest} />
        <span
          aria-hidden
          className={[
            "pointer-events-none absolute inset-0 overflow-clip rounded-md transition-colors duration-150",
            "border border-solid border-gray-300 bg-transparent",
            "group-hover:border-primary-600",
            "peer-checked:border-transparent peer-checked:bg-primary-600",
            "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary-600",
          ].join(" ")}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-[22%_17%_26%_17%] scale-50 overflow-clip text-white opacity-0 transition-all duration-150 peer-checked:scale-100 peer-checked:opacity-100"
        >
          <IconCheckmark aria-hidden className="absolute inset-0 block size-full max-w-none" />
        </span>
      </span>
      <span className="text-body1 text-primary-950">{labelText}</span>
    </label>
  );
}
