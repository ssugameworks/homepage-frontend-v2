import { ROUTES } from "@/shared/config";
import { StatusMessage } from "@/shared/ui";

/**
 * 라우트 로더/렌더링 중 잡히지 않은 에러의 최종 안전망.
 * 레이아웃 자체가 무너진 경우라 페이지 전체를 대체한다. 원인은 라우터가 콘솔에 남긴다.
 */
export default function RouteErrorPage() {
  return (
    <div className="flex min-h-svh flex-col bg-surface-white">
      <StatusMessage
        headingLevel="h1"
        title="페이지를 불러오지 못했어요"
        description="새로고침해도 그대로면 잠시 후 다시 들어와 주세요."
        action={{ label: "새로고침", onClick: () => window.location.reload() }}
        secondaryAction={{ label: "홈으로", onClick: () => window.location.assign(ROUTES.HOME) }}
      />
    </div>
  );
}
