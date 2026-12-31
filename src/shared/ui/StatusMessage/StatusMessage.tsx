import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { tv } from "tailwind-variants";

type StatusAction = { label: string; disabled?: boolean } & (
  | { to: string; onClick?: never }
  | { onClick: () => void; to?: never }
);

export type StatusMessageProps = {
  title: string;
  /** 페이지에 다른 h1이 없으면 h1을 쓴다. */
  headingLevel?: "h1" | "h2";
  description?: ReactNode;
  /** 이 상태에서 벗어나는 가장 좋은 방법. */
  action: StatusAction;
  /** 그 방법이 안 통할 때 갈 곳. */
  secondaryAction?: StatusAction;
  /**
   * - page: 페이지 전체를 대신한다
   * - section: 제목이 있는 페이지에서 한 구획만 대신한다
   * - card: 신청 폼처럼 가운데 카드가 놓이는 화면에 쓴다
   */
  layout?: "page" | "section" | "card";
};

const status = tv(
  {
    slots: {
      root: "flex w-full flex-col",
      box: "flex flex-col items-start",
      title: "text-balance font-bold text-primary-950 leading-tight tracking-dense",
      description: "text-pretty text-gray-700 leading-relaxed",
      actions: "flex flex-wrap items-center",
      primary:
        "inline-flex cursor-pointer items-center justify-center bg-primary-600 font-medium text-white transition-colors hover:bg-primary-700 disabled:cursor-default disabled:opacity-60",
      secondary:
        "inline-flex h-11 cursor-pointer items-center font-medium text-primary-950 transition-colors hover:text-primary-600",
    },
    variants: {
      layout: {
        page: {
          root: "mx-auto max-w-268 flex-1 justify-center px-6 py-20",
          title: "text-heading1 lg:text-6xl",
          description: "mt-4 text-subheading lg:mt-6",
          actions: "mt-8 gap-6 lg:mt-12",
          primary: "h-12 rounded-full px-7 text-subheading",
          secondary: "text-subheading",
        },
        section: {
          root: "py-12 lg:py-16",
          title: "text-heading3 lg:text-heading2",
          description: "mt-2 text-body1",
          actions: "mt-6 gap-5",
          primary: "h-11 rounded-full px-6 text-body1",
          secondary: "text-body1",
        },
        card: {
          root: "flex-1 items-center justify-center px-5 py-16 md:px-6",
          box: "w-full max-w-130 rounded-[1.25rem] bg-surface-white p-8 shadow-[0_4px_16px_rgba(0,0,0,0.08)] md:p-12",
          title: "text-heading2 md:text-heading1",
          description: "mt-3 text-body1 md:text-subheading",
          actions: "mt-10 w-full flex-col gap-2 md:mt-14",
          primary:
            "h-14 w-full rounded-2xl text-subheading [background-image:var(--color-button-primary)]",
          secondary: "text-body1",
        },
      },
    },
    defaultVariants: { layout: "page" },
  },
  // 프로젝트의 글자 크기 클래스를 색으로 잘못 알고 글자색을 지우는 것을 막는다.
  { twMerge: false }
);

function Action({ action, className }: { action: StatusAction; className: string }) {
  return action.to !== undefined ? (
    <Link to={action.to} className={className}>
      {action.label}
    </Link>
  ) : (
    <button type="button" disabled={action.disabled} onClick={action.onClick} className={className}>
      {action.label}
    </button>
  );
}

/** 오류·404처럼 본문을 보여줄 수 없을 때 이유와 다음 행동을 함께 안내한다. */
export function StatusMessage({
  title,
  headingLevel: Heading = "h2",
  description,
  action,
  secondaryAction,
  layout,
}: StatusMessageProps) {
  const styles = status({ layout });

  return (
    <div className={styles.root()}>
      <div className={styles.box()}>
        <div role="alert">
          <Heading className={styles.title()}>{title}</Heading>
          {description ? <p className={styles.description()}>{description}</p> : null}
        </div>
        <div className={styles.actions()}>
          <Action action={action} className={styles.primary()} />
          {secondaryAction ? (
            <Action action={secondaryAction} className={styles.secondary()} />
          ) : null}
        </div>
      </div>
    </div>
  );
}
