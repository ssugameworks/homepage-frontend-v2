import { fieldError, fieldValidators } from "@/shared/lib";
import { TextField } from "@/shared/ui";
import { StepHeading } from "@/shared/ui/form-wizard";
import type { RegisterForm } from "../../model/types";
import type { RegisterFormApi } from "../../model/useRegisterForm";
import { isValidName, isValidPhone, nameSchema, phoneSchema } from "../../model/validation";

type BasicInfoStepProps = {
  form: RegisterFormApi;
};

function formatPhoneInput(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length < 4) return digits;
  if (digits.length < 8) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}

export function BasicInfoStep({ form }: BasicInfoStepProps) {
  return (
    <div className="flex flex-col gap-8">
      <StepHeading title="이름과 연락처를 알려 주세요" />

      <form.Field name="name" validators={fieldValidators(nameSchema)}>
        {(field) => {
          const message = fieldError(field, nameSchema);
          return (
            <TextField
              label="이름"
              name="name"
              autoComplete="name"
              placeholder="홍길동"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              hint={message}
              state={message ? "error" : "default"}
            />
          );
        }}
      </form.Field>

      <form.Field name="phone" validators={fieldValidators(phoneSchema)}>
        {(field) => {
          const message = fieldError(field, phoneSchema);
          return (
            <TextField
              label="휴대폰 번호"
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              maxLength={13}
              placeholder="010-0000-0000"
              value={field.state.value}
              onChange={(e) => field.handleChange(formatPhoneInput(e.target.value))}
              onBlur={field.handleBlur}
              hint={message}
              state={message ? "error" : "default"}
            />
          );
        }}
      </form.Field>
    </div>
  );
}

export function canProceedBasicInfo(form: RegisterForm) {
  return isValidName(form.name) && isValidPhone(form.phone);
}
