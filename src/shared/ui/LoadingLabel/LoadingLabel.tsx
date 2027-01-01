import type { ReactNode } from "react";

const DOT_DELAYS = ["0s", "0.15s", "0.3s"];

type LoadingLabelProps = {
  loading: boolean;
  children: ReactNode;
};

/**
 * 버튼 글자. 기다리는 동안에는 같은 자리에서 점 세 개가 차례로 밝아진다.
 * 글자는 투명하게 남겨서 버튼 너비가 바뀌지 않고, 화면 낭독기도 어떤 버튼인지 읽을 수 있다.
 */
export function LoadingLabel({ loading, children }: LoadingLabelProps) {
  return (
    <span className="relative inline-flex items-center justify-center">
      <span className={loading ? "opacity-0" : undefined}>{children}</span>
      {loading ? (
        <span aria-hidden className="absolute inset-0 flex items-center justify-center gap-1.5">
          {DOT_DELAYS.map((delay) => (
            <span
              key={delay}
              className="size-1.5 animate-loading-dot rounded-full bg-current"
              style={{ animationDelay: delay }}
            />
          ))}
        </span>
      ) : null}
    </span>
  );
}
