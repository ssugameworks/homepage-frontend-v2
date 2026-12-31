import type { ReactNode } from "react";

export type StatusMessageProps = {
  title: string;
  /** 페이지에 다른 h1이 없으면 h1을 쓴다. */
  headingLevel?: "h1" | "h2";
  description?: string;
  /** 사용자가 이 상태에서 벗어날 수 있는 버튼이나 링크. */
  actions: ReactNode;
};

/** 오류·404처럼 본문을 보여줄 수 없을 때 이유와 다음 행동을 함께 안내한다. */
export function StatusMessage({
  title,
  headingLevel: Heading = "h2",
  description,
  actions,
}: StatusMessageProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-5 py-20 text-center">
      <div className="flex flex-col gap-2" role="alert">
        <Heading className="typo-heading3 text-text-primary">{title}</Heading>
        {description ? <p className="typo-body1 text-text-tertiary">{description}</p> : null}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">{actions}</div>
    </div>
  );
}
