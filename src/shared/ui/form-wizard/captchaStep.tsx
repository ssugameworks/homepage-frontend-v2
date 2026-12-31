import type { AnyFormApi } from "@tanstack/react-form";
import { StepHeading } from "./StepHeading";
import { Turnstile } from "./Turnstile";
import type { StepDefinition } from "./types";

/** 폼 값 타입에 turnstileToken: string 필드가 있어야 한다. */
export function createCaptchaStep<TFormApi extends AnyFormApi>(
  siteKey: string
): StepDefinition<TFormApi> {
  return {
    id: "captcha",
    render: (f, ctx) => (
      <div className="flex flex-col gap-8">
        <StepHeading title="사람인지 확인할게요" description="확인되면 바로 제출할 수 있어요" />
        <div>
          <Turnstile
            siteKey={siteKey}
            resetKey={ctx.retryCount}
            onVerify={(token) => f.setFieldValue("turnstileToken" as never, token as never)}
          />
        </div>
      </div>
    ),
    canProceed: (values) => Boolean((values as { turnstileToken?: string }).turnstileToken),
    incompleteMessage: "위에서 사람인지 확인을 마치면 제출할 수 있어요",
  };
}
