import type { AnyFieldApi } from "@tanstack/react-form";
import { useForm } from "@tanstack/react-form";
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ApiError } from "@/shared/api";
import { ROUTES } from "@/shared/config";
import { fieldError, fieldValidators, formatStudentId, studentIdSchema } from "@/shared/lib";
import { DmLink, TextField } from "@/shared/ui";
import { FormWizard, type StepDefinition } from "@/shared/ui/form-wizard";
import { checkMembership, submitFormAnswers } from "../api/applyFormApi";
import { getAskedFields } from "../model/conditions";
import { canProceedField, FIELD_KINDS } from "../model/fieldKinds";
import type { NotionFormSchema } from "../model/types";
import { DraftSavedBubble } from "./DraftSavedBubble";

const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string;

type FieldValue = string | string[] | boolean | null;
type NotionFormValues = Record<string, FieldValue> & { studentId: string };

type MembershipFailure = "not-found" | "limited" | "error";

const MEMBERSHIP_MESSAGES: Record<MembershipFailure, string> = {
  "not-found": "가입한 기록이 없어요. 학번이 맞는지 확인해 주세요.",
  limited: "지금 확인하는 사람이 많아요. 1분 뒤에 다시 눌러 주세요.",
  error: "가입 여부를 확인하지 못했어요. 다시 눌러 주세요.",
};

/** "다음"이나 "제출하기"를 누르면 가입한 학번인지 확인한다. 한 번 확인한 학번은 다시 묻지 않는다. */
function useMembershipCheck() {
  const [failure, setFailure] = useState<{ studentId: string; reason: MembershipFailure }>();
  const verifiedRef = useRef<string>(undefined);

  const verify = async (studentId: string) => {
    if (verifiedRef.current === studentId) return true;
    setFailure(undefined);
    try {
      const { exists } = await checkMembership(studentId);
      if (exists) verifiedRef.current = studentId;
      else setFailure({ studentId, reason: "not-found" });
      return exists;
    } catch (error) {
      const limited = error instanceof ApiError && error.status === 429;
      setFailure({ studentId, reason: limited ? "limited" : "error" });
      return false;
    }
  };

  /** 학번을 고치면 이전 학번의 결과는 보여 주지 않는다. */
  const failureOf = (studentId: string) =>
    failure?.studentId === studentId ? failure.reason : undefined;

  return { verify, failureOf };
}

type StudentIdFieldProps = {
  fieldApi: AnyFieldApi;
  failureOf: (studentId: string) => MembershipFailure | undefined;
};

function StudentIdField({ fieldApi, failureOf }: StudentIdFieldProps) {
  const value = (fieldApi.state.value as string | null) ?? "";
  const message = fieldError(fieldApi, studentIdSchema);
  const failure = failureOf(value);
  const hint = message ?? (failure && MEMBERSHIP_MESSAGES[failure]);

  return (
    <div className="flex flex-col items-start gap-5">
      <TextField
        label="학번을 입력해 주세요"
        labelStyle="question"
        name="studentId"
        inputMode="numeric"
        maxLength={8}
        placeholder="숫자 8자리"
        value={value}
        onChange={(e) => fieldApi.handleChange(formatStudentId(e.target.value))}
        onBlur={fieldApi.handleBlur}
        hint={hint}
        state={hint ? "error" : "default"}
        autoFocus
      />

      {failure === "not-found" ? (
        <Link
          to={ROUTES.REGISTER}
          className="inline-flex h-10 items-center rounded-full border border-gray-300 border-solid px-4 font-medium text-body2 text-primary-950 transition-colors hover:border-primary-600 hover:text-primary-600"
        >
          가입하러 가기
        </Link>
      ) : null}
      {failure === "error" ? <DmLink /> : null}
    </div>
  );
}

function defaultValueFor(kind: NotionFormSchema["fields"][number]["kind"]): FieldValue {
  if (kind === "single_choice") return null;
  if (kind === "multi_choice") return [];
  return "";
}

type NotionFormRendererProps = {
  schema: NotionFormSchema;
  /** 첫 스텝에서 "이전"을 누르면 호출된다 (예: 활동 소개 화면으로 복귀). */
  onExit: () => void;
  /** 신청을 다 보낸 뒤 불린다. */
  onSubmitted: () => void;
};

export function NotionFormRenderer({ schema, onExit, onSubmitted }: NotionFormRendererProps) {
  const navigate = useNavigate();

  const { verify, failureOf } = useMembershipCheck();

  const defaultValues: NotionFormValues = { studentId: "" };
  for (const field of schema.fields) {
    defaultValues[field.id] = defaultValueFor(field.kind);
  }
  const form = useForm({ defaultValues });

  const studentIdStep: StepDefinition<typeof form> = {
    id: "student-id",
    render: (f) => (
      <f.Field name="studentId" validators={fieldValidators(studentIdSchema)}>
        {(fieldApi) => <StudentIdField fieldApi={fieldApi} failureOf={failureOf} />}
      </f.Field>
    ),
    canProceed: (values) => studentIdSchema.safeParse(values.studentId).success,
    verify: (values) => verify(values.studentId),
  };

  // 질문마다 뜨면 번거로우니 처음 만나는 긴 답변에서만 알려 준다.
  const isFirstLongText = (id: string) =>
    getAskedFields(schema.fields, form.state.values).find((field) => field.kind === "long_text")
      ?.id === id;

  const notionQuestionSteps: StepDefinition<typeof form>[] = schema.fields.map((field) => {
    const { render, schema: toSchema } = FIELD_KINDS[field.kind];
    const answerSchema = toSchema(field);

    return {
      id: field.id,
      render: (f) => (
        <f.Field name={field.id} validators={fieldValidators(answerSchema)}>
          {(fieldApi) =>
            render(
              fieldApi,
              field,
              fieldError(fieldApi, answerSchema),
              isFirstLongText(field.id) ? <DraftSavedBubble /> : null
            )
          }
        </f.Field>
      ),
      isAsked: (values) => getAskedFields(schema.fields, values).includes(field),
      canProceed: (values) => canProceedField(field.kind, field, values[field.id]),
    };
  });

  // 활동 신청의 고정 요구사항은 학번뿐이다. 노션 질문은 0개 이상이며,
  // 질문 DB가 없는 활동은 학번만 입력하고 바로 제출한다.
  const steps = [studentIdStep, ...notionQuestionSteps];

  return (
    <FormWizard
      form={form}
      steps={steps}
      submitErrorTitle="활동 신청을 보내지 못했어요"
      closedAction={{ label: "다른 활동 보기", onClick: () => navigate(ROUTES.ACTIVITIES) }}
      storageKey={`notion-form:${schema.slug}`}
      title={`${schema.title} 신청`}
      captchaSiteKey={TURNSTILE_SITE_KEY}
      onSubmit={async (turnstileToken) => {
        const values = form.state.values;
        const answers: Record<string, string | string[]> = {};
        // 답을 바꿔 묻지 않게 된 질문에 적어 둔 내용은 보내지 않는다.
        for (const field of getAskedFields(schema.fields, values)) {
          const value = values[field.id];
          if (value != null && typeof value !== "boolean") answers[field.id] = value;
        }
        await submitFormAnswers(schema.slug, {
          studentId: values.studentId,
          answers,
          // 소개 화면에서 동의 안내를 보고 신청하기를 눌러야만 이 폼에 들어올 수 있다.
          privacyConsent: true,
          overseasTransferConsent: true,
          turnstileToken,
        });
      }}
      onSubmitted={onSubmitted}
      onExit={onExit}
    />
  );
}
