import { fieldError, fieldValidators } from "@/shared/lib";
import { TextField } from "@/shared/ui";
import type { RegisterForm } from "../../model/types";
import type { RegisterFormApi } from "../../model/useRegisterForm";
import { formatStudentId, isValidStudentId, studentIdSchema } from "../../model/validation";

export function StudentIdStep({ form }: { form: RegisterFormApi }) {
  return (
    <form.Field name="studentId" validators={fieldValidators(studentIdSchema)}>
      {(field) => {
        const message = fieldError(field, studentIdSchema);
        return (
          <TextField
            label="학번을 입력해 주세요"
            labelStyle="question"
            name="studentId"
            inputMode="numeric"
            maxLength={8}
            placeholder="숫자 8자리"
            value={field.state.value}
            onChange={(e) => field.handleChange(formatStudentId(e.target.value))}
            onBlur={field.handleBlur}
            hint={message}
            state={message ? "error" : "default"}
          />
        );
      }}
    </form.Field>
  );
}

export function canProceedStudentId(form: RegisterForm) {
  return isValidStudentId(form.studentId);
}
