import { tv } from "tailwind-variants";
import { LoadingLabel } from "../LoadingLabel";
import type { ButtonProps } from "./Button.types";

const button = tv(
  {
    base: [
      "inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-full transition-colors duration-200",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600",
      "disabled:cursor-not-allowed aria-busy:cursor-default",
    ],
    variants: {
      size: {
        sm: "h-10 px-4 font-medium text-body2",
        md: "h-12 px-6 font-medium text-body1",
        lg: "h-14 px-8 font-semibold text-subheading",
      },
      /** 한 화면에서 primary는 다음에 할 일 하나에만 쓴다. */
      variant: {
        primary:
          "bg-primary-600 text-white hover:enabled:bg-primary-700 disabled:bg-gray-200 disabled:text-gray-700",
        outline:
          "border border-gray-300 border-solid text-primary-950 hover:enabled:border-primary-600 hover:enabled:text-primary-600 disabled:opacity-50",
        ghost: "text-gray-700 hover:enabled:text-primary-950 disabled:opacity-50",
      },
      fullWidth: { true: "w-full" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
  // 프로젝트의 글자 크기 클래스를 색으로 잘못 알고 글자색을 지우는 것을 막는다.
  { twMerge: false }
);

/**
 * @example
 * <Button variant="outline" size="sm">계좌 복사</Button>
 */
export function Button({
  variant,
  size,
  fullWidth,
  className,
  children,
  loading = false,
  onClick,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    // disabled로 막으면 초점을 잃고 회색으로 바뀌어 멈춘 것처럼 보인다.
    <button
      type={type}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      onClick={loading ? undefined : onClick}
      className={button({ variant, size, fullWidth, className })}
      {...rest}
    >
      <LoadingLabel loading={loading}>{children}</LoadingLabel>
    </button>
  );
}
