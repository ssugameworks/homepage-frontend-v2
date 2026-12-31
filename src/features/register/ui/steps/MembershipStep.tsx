import { useId } from "react";
import type { SiteSettings } from "@/entities/site-setting";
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
        description={`이번에는 ${target} 학생만 모집하고 있어요`}
      />

      <form.Field name="isEligible">
        {(field) => (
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
        )}
      </form.Field>
    </div>
  );
}

export function canProceedMembership(form: RegisterForm) {
  return form.isEligible === true;
}
