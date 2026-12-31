import {
  ErrorBoundary as SuspensiveErrorBoundary,
  useErrorBoundaryFallbackProps,
} from "@suspensive/react";
import type { ComponentPropsWithoutRef } from "react";
import { StatusMessage } from "./StatusMessage";

/** 내용이 사라진 자리에 이유와 다시 시도할 방법을 남긴다. */
function DefaultErrorFallback() {
  const { reset } = useErrorBoundaryFallbackProps();

  return (
    <StatusMessage
      title="화면을 보여 주지 못했어요"
      description="다시 시도해도 그대로면 새로고침해 보세요."
      action={{ label: "다시 시도", onClick: reset }}
      secondaryAction={{ label: "새로고침", onClick: () => window.location.reload() }}
    />
  );
}

/**
 * 하위 트리에서 렌더링 중 발생한(캐치되지 않은) 에러를 잡아 그 자리에 안내를 보여준다.
 * 페이지 전체를 흰 화면으로 날리는 대신, 문제가 생긴 구획만 바꾸고 나머지는 그대로 둔다.
 */
export function ErrorBoundary({
  fallback,
  ...props
}: Omit<ComponentPropsWithoutRef<typeof SuspensiveErrorBoundary>, "fallback"> & {
  fallback?: ComponentPropsWithoutRef<typeof SuspensiveErrorBoundary>["fallback"];
}) {
  return <SuspensiveErrorBoundary {...props} fallback={fallback ?? <DefaultErrorFallback />} />;
}
