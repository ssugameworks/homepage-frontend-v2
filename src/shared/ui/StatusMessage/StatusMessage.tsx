import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { tv } from "tailwind-variants";
import { formColumnClass } from "../form-wizard/formColumn";
import { LoadingLabel } from "../LoadingLabel";

type StatusAction = { label: string; loading?: boolean } & (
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
   * - form: 가입·신청 화면에서 질문이 놓이던 자리에 쓴다
   */
  layout?: "page" | "section" | "form";
};

const status = tv(
  {
    slots: {
      root: "flex w-full flex-col",
      box: "flex flex-col items-start",
      title: "text-balance font-bold text-primary-950 leading-tight",
      description: "text-pretty text-gray-700 leading-relaxed",
      actions: "flex flex-wrap items-center",
      primary:
        "inline-flex cursor-pointer items-center justify-center bg-primary-600 font-medium text-white transition-colors hover:bg-primary-700 aria-busy:cursor-default",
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
        form: {
          root: formColumnClass,
          title: "text-3xl lg:text-heading1",
          description: "mt-3 text-subheading",
          actions: "mt-10 gap-6",
          primary: "h-14 rounded-full px-8 text-subheading",
          secondary: "text-subheading",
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
    <button
      type="button"
      aria-busy={action.loading || undefined}
      aria-disabled={action.loading || undefined}
      onClick={action.loading ? undefined : action.onClick}
      className={className}
    >
      <LoadingLabel loading={action.loading ?? false}>{action.label}</LoadingLabel>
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
