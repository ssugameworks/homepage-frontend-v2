import { fieldError, fieldValidators } from "@/shared/lib";
import { TextField } from "@/shared/ui";
import type { RegisterForm } from "../../model/types";
import type { RegisterFormApi } from "../../model/useRegisterForm";
import { formatStudentId, isValidStudentId, studentIdSchema } from "../../model/validation";

export function StudentIdStep({ form }: { form: RegisterFormApi }) {
  return (
    <div className="flex flex-col gap-6">
      <p className="typo-heading3 typo-bold text-primary-950">학번을 입력해주세요</p>

      <form.Field name="studentId" validators={fieldValidators(studentIdSchema)}>
        {(field) => {
          const message = fieldError(field, studentIdSchema);
          return (
            <TextField
              label="학번"
              name="studentId"
              inputMode="numeric"
              maxLength={8}
              placeholder="학번 8자리를 입력해주세요"
              value={field.state.value}
              onChange={(e) => field.handleChange(formatStudentId(e.target.value))}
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

export function canProceedStudentId(form: RegisterForm) {
  return isValidStudentId(form.studentId);
}
