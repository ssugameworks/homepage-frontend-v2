import { z } from "zod";
import { apiGetValidated, apiPost } from "@/shared/api";
import { type NotionFormSchema, notionFormSchemaSchema } from "../model/types";

const membershipStatusSchema = z.object({ exists: z.boolean() });

export function fetchFormSchema(slug: string): Promise<NotionFormSchema> {
  return apiGetValidated(
    `/forms/${encodeURIComponent(slug)}`,
    notionFormSchemaSchema,
    "신청 폼을 불러오지 못했어요"
  );
}

export async function submitFormAnswers(
  slug: string,
  input: {
    studentId: string;
    answers: Record<string, string | string[]>;
    privacyConsent: boolean;
    overseasTransferConsent: boolean;
    turnstileToken: string;
  }
): Promise<void> {
  await apiPost(`/forms/${encodeURIComponent(slug)}/submit`, input, "활동 신청을 보내지 못했어요");
}

/** 학번이 가입 신청 DB에 존재하는지 확인한다 — 가입 신청을 완료한 사람만 활동에 신청할 수 있다. */
export function checkMembership(studentId: string): Promise<{ exists: boolean }> {
  return apiGetValidated(
    `/register/check?studentId=${encodeURIComponent(studentId)}`,
    membershipStatusSchema,
    "가입 여부를 확인하지 못했어요"
  );
}
