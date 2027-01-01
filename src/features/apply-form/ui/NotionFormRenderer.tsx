import type { AnyFieldApi, AnyFormApi } from "@tanstack/react-form";
import { useForm } from "@tanstack/react-form";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ApiError } from "@/shared/api";
import { ROUTES } from "@/shared/config";
import { fieldError, fieldValidators, formatStudentId, studentIdSchema } from "@/shared/lib";
import { Button, DmLink, TextField } from "@/shared/ui";
import { FormWizard, type StepDefinition } from "@/shared/ui/form-wizard";
import { checkMembership, submitFormAnswers } from "../api/applyFormApi";
import { getAskedFields } from "../model/conditions";
import { canProceedField, FIELD_KINDS } from "../model/fieldKinds";
import type { NotionFormSchema } from "../model/types";
import { DraftSavedBubble } from "./DraftSavedBubble";

const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string;

type FieldValue = string | string[] | boolean | null;
type NotionFormValues = Record<string, FieldValue> & {
  studentId: string;
  /** 가입 신청 DB 조회에 성공한 학번. studentId와 일치할 때만 다음 단계로 넘어갈 수 있다. */
  verifiedStudentId: string;
  checkingStudentId: boolean;
};

type MembershipStatus = "idle" | "checking" | "verified" | "not-found" | "limited" | "error";

/** 학번 형식이 유효해지면 디바운스 후 가입 신청 DB에 존재하는지 확인한다. */
function useMembershipCheck(
  studentId: string,
  {
    onResult,
    onChecking,
  }: {
    onResult: (verifiedId: string | null) => void;
    onChecking: (checking: boolean) => void;
  }
) {
  const [status, setStatus] = useState<MembershipStatus>("idle");
  const [retryKey, setRetryKey] = useState(0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: onResult와 onChecking(form.setFieldValue)은 매 렌더 재생성되지만 안정적으로 동작해 의존성에서 제외한다.
  useEffect(() => {
    if (!studentIdSchema.safeParse(studentId).success) {
      setStatus("idle");
      onResult(null);
      onChecking(false);
      return;
    }

    let cancelled = false;
    setStatus("checking");
    onChecking(true);
    const timer = setTimeout(() => {
      checkMembership(studentId)
        .then((result) => {
          if (cancelled) return;
          setStatus(result.exists ? "verified" : "not-found");
          onResult(result.exists ? studentId : null);
          onChecking(false);
        })
        .catch((error: unknown) => {
          if (cancelled) return;
          setStatus(error instanceof ApiError && error.status === 429 ? "limited" : "error");
          onResult(null);
          onChecking(false);
        });
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [studentId, retryKey]);

  return { status, retry: () => setRetryKey((n) => n + 1) };
}

function StudentIdField({ fieldApi, form }: { fieldApi: AnyFieldApi; form: AnyFormApi }) {
  const value = (fieldApi.state.value as string | null) ?? "";
  const message = fieldError(fieldApi, studentIdSchema);

  const { status, retry } = useMembershipCheck(value, {
    onResult: (verifiedId) => form.setFieldValue("verifiedStudentId", verifiedId ?? ""),
    onChecking: (checking) => form.setFieldValue("checkingStudentId", checking),
  });

  const membershipHint =
    status === "checking"
      ? "가입 여부를 확인하고 있어요…"
      : status === "verified"
        ? "확인됐어요"
        : status === "not-found"
          ? "가입한 기록이 없어요. 학번이 맞는지 확인해 주세요."
          : status === "limited"
            ? "지금 확인하는 사람이 많아요. 1분 뒤에 다시 확인해 주세요."
            : status === "error"
              ? "가입 여부를 확인하지 못했어요. 계속 안 되면 문의해 주세요."
              : undefined;
  const canRetry = status === "limited" || status === "error";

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
        hint={message ?? membershipHint}
        state={
          message || status === "not-found" || canRetry
            ? "error"
            : status === "verified"
              ? "success"
              : "default"
        }
        autoFocus
      />

      {status === "not-found" ? (
        <Link
          to={ROUTES.REGISTER}
          className="inline-flex h-10 items-center rounded-full border border-gray-300 border-solid px-4 font-medium text-body2 text-primary-950 transition-colors hover:border-primary-600 hover:text-primary-600"
        >
          가입하러 가기
        </Link>
      ) : null}

      {canRetry ? (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={retry}>
            다시 확인하기
          </Button>
          {status === "error" ? <DmLink /> : null}
        </div>
      ) : null}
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

  const defaultValues: NotionFormValues = {
    studentId: "",
    verifiedStudentId: "",
    checkingStudentId: false,
  };
  for (const field of schema.fields) {
    defaultValues[field.id] = defaultValueFor(field.kind);
  }
  const form = useForm({ defaultValues });

  const studentIdStep: StepDefinition<typeof form> = {
    id: "student-id",
    render: (f) => (
      <f.Field name="studentId" validators={fieldValidators(studentIdSchema)}>
        {(fieldApi) => <StudentIdField fieldApi={fieldApi} form={f} />}
      </f.Field>
    ),
    canProceed: (values) =>
      studentIdSchema.safeParse(values.studentId).success &&
      values.studentId !== "" &&
      values.studentId === values.verifiedStudentId,
    isChecking: (values) => values.checkingStudentId,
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
