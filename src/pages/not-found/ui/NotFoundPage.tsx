import { ROUTES } from "@/shared/config";
import { StatusMessage } from "@/shared/ui";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[70svh] flex-1 flex-col">
      <StatusMessage
        headingLevel="h1"
        title="찾는 페이지가 없어요"
        description="주소가 바뀌었거나 잘못 입력됐을 수 있어요."
        action={{ label: "홈으로", to: ROUTES.HOME }}
        secondaryAction={{ label: "활동 보기", to: ROUTES.ACTIVITIES }}
      />
    </div>
  );
}
