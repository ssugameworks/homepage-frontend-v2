import type { AnyFormApi } from "@tanstack/react-form";
import type { ReactNode } from "react";

export type StepDefinition<TFormApi extends AnyFormApi> = {
  id: string;
  render: (form: TFormApi) => ReactNode;
  canProceed: (values: TFormApi["state"]["values"]) => boolean;
  /** 지금까지의 답에 따라 건너뛸 수 있는 스텝. 앞 스텝의 답만 보고 정해야 한다. */
  isAsked?: (values: TFormApi["state"]["values"]) => boolean;
  /** 답하지 않고 "다음"을 눌렀을 때 보여 줄 말. 입력칸이 스스로 오류를 보여 주는 스텝에는 필요 없다. */
  incompleteMessage?: string;
  /** "다음"을 눌렀을 때 서버에 확인할 것. 통과하지 못하면 false를 주고, 이유는 입력칸이 보여 준다. */
  verify?: (values: TFormApi["state"]["values"]) => Promise<boolean>;
};
