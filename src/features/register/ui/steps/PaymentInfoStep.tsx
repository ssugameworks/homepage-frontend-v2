import { useId } from "react";
import { Radio, RadioGroup } from "@/shared/ui";
import { StepHeading } from "@/shared/ui/form-wizard";
import { MILITARY_LEAVE, PAYMENT_COMPLETED } from "../../model/constants";
import type { RegisterForm } from "../../model/types";
import type { RegisterFormApi } from "../../model/useRegisterForm";

export function PaymentInfoStep({ form }: { form: RegisterFormApi }) {
  const labelId = useId();

  return (
    <div className="flex flex-col gap-8">
      <StepHeading
        id={labelId}
        title="군휴학생이신가요?"
        description="군휴학생은 회비를 내지 않아요"
      />

      <form.Field name="paymentStatus">
        {(field) => (
          <RadioGroup aria-labelledby={labelId}>
            <Radio
              name="paymentStatus"
              value={PAYMENT_COMPLETED}
              label="아니요, 회비를 납부할게요"
              checked={field.state.value === PAYMENT_COMPLETED}
              onChange={() => field.handleChange(PAYMENT_COMPLETED)}
            />
            <Radio
              name="paymentStatus"
              value={MILITARY_LEAVE}
              label="네, 군휴학생이에요"
              checked={field.state.value === MILITARY_LEAVE}
              onChange={() => field.handleChange(MILITARY_LEAVE)}
            />
          </RadioGroup>
        )}
      </form.Field>
    </div>
  );
}

export function canProceedPaymentInfo(form: RegisterForm) {
  return form.paymentStatus != null;
}
