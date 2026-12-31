import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/shared/config";
import { Button, StatusMessage } from "@/shared/ui";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[60vh] flex-1 flex-col">
      <StatusMessage
        headingLevel="h1"
        title="찾는 페이지가 없어요"
        description="주소가 바뀌었거나 잘못 입력됐을 수 있어요."
        actions={
          <>
            <Button variant="outline" onClick={() => navigate(ROUTES.ACTIVITIES)}>
              활동 보기
            </Button>
            <Button onClick={() => navigate(ROUTES.HOME)}>홈으로</Button>
          </>
        }
      />
    </div>
  );
}
