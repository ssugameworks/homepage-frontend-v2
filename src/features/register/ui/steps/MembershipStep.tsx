import { useId } from "react";
import type { SiteSettings } from "@/entities/site-setting";
import { INSTAGRAM_DM } from "@/shared/config";
import { Radio, RadioGroup } from "@/shared/ui";
import { StepHeading } from "@/shared/ui/form-wizard";
import type { RegisterForm } from "../../model/types";
import type { RegisterFormApi } from "../../model/useRegisterForm";

/** 모두 받지 않을 때의 가입 대상. */
export type LimitedMembership = Exclude<SiteSettings["membership"], "all">;

const COPY: Record<LimitedMembership, { target: string; question: string; no: string }> = {
  department: {
    target: "글로벌미디어학부",
    question: "IT대학 글로벌미디어학부 학생인가요?",
    no: "아니요, 다른 학부나 학과예요",
  },
  college: {
    target: "IT대학",
    question: "IT대학 학생인가요?",
    no: "아니요, 다른 단과대학이에요",
  },
};

export function membershipTarget(membership: LimitedMembership) {
  return COPY[membership].target;
}

/**
 * 글로벌미디어학부나 IT대학만 모집할 때 맨 처음 묻는다. 개인정보를 적거나 회비를 보낸 뒤에 막히면 안 된다.
 * 통과한 사람은 모두 "네"라고 답한 사람이라 답은 서버로 보내지 않는다.
 */
export function MembershipStep({
  form,
  membership,
}: {
  form: RegisterFormApi;
  membership: LimitedMembership;
}) {
  const { target, question, no } = COPY[membership];
  const labelId = useId();

  return (
    <div className="flex flex-col gap-8">
      <StepHeading
        id={labelId}
        title={question}
        description={`이번에는 ${target} 학생만 모집하고 있어요. 휴학생도 가입할 수 있어요.`}
      />

      <form.Field name="isEligible">
        {(field) => (
          <>
            <RadioGroup aria-labelledby={labelId}>
              <Radio
                name="isEligible"
                value="yes"
                label={`네, ${target} 학생이에요`}
                checked={field.state.value === true}
                onChange={() => field.handleChange(true)}
              />
              <Radio
                name="isEligible"
                value="no"
                label={no}
                checked={field.state.value === false}
                onChange={() => field.handleChange(false)}
              />
            </RadioGroup>
            {field.state.value === false ? (
              <div role="status" className="rounded-2xl bg-gray-100 p-5">
                <p className="font-bold text-primary-950 text-subheading">
                  아쉽지만 이번에는 가입할 수 없어요
                </p>
                <p className="mt-1 text-pretty text-body1 text-gray-700">
                  다음 모집이 궁금하면 Instagram DM으로 물어보세요.
                </p>
                <a
                  href={INSTAGRAM_DM.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex min-h-11 items-center font-medium text-body1 text-primary-600 underline-offset-4 hover:underline"
                >
                  DM 보내기
                  <span className="sr-only">, 새 탭에서 열려요</span>
                </a>
              </div>
            ) : null}
          </>
        )}
      </form.Field>
    </div>
  );
}

export function canProceedMembership(form: RegisterForm) {
  return form.isEligible === true;
}
