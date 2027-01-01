import type { AnyFormApi } from "@tanstack/react-form";
import type { ReactNode } from "react";

export type StepRenderContext = {
  /** 마지막 스텝에서 제출이 실패할 때마다 1씩 증가한다 (예: 캡차 위젯 리셋 트리거용). */
  retryCount: number;
};

export type StepDefinition<TFormApi extends AnyFormApi> = {
  id: string;
  render: (form: TFormApi, ctx: StepRenderContext) => ReactNode;
  canProceed: (values: TFormApi["state"]["values"]) => boolean;
  /** 지금까지의 답에 따라 건너뛸 수 있는 스텝. 앞 스텝의 답만 보고 정해야 한다. */
  isAsked?: (values: TFormApi["state"]["values"]) => boolean;
  /** 답하지 않고 "다음"을 눌렀을 때 보여 줄 말. 입력칸이 스스로 오류를 보여 주는 스텝에는 필요 없다. */
  incompleteMessage?: string;
  /** Captcha처럼 사용자 질문이 아닌 단계는 진행률 계산에서 제외한다. */
  includeInProgress?: boolean;
};
