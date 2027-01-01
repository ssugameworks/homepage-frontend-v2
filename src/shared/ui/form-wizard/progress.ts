import type { AnyFormApi } from "@tanstack/react-form";
import type { StepDefinition } from "./types";

export type PersistedProgress = { stepId: string; values: Record<string, unknown> };

export function readProgress(storageKey: string): PersistedProgress | null {
  try {
    const raw = sessionStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as PersistedProgress) : null;
  } catch {
    return null;
  }
}

/** 지금까지의 답에 맞는 스텝만 남긴다. */
export function getAskedSteps<TFormApi extends AnyFormApi>(
  steps: StepDefinition<TFormApi>[],
  values: TFormApi["state"]["values"]
) {
  return steps.filter((step) => step.isAsked?.(values) ?? true);
}

/** 저장 대상이 아닌 필드(캡차 토큰 등)는 폼의 기본값으로 채운다. */
export function mergeSavedValues(form: AnyFormApi, saved: PersistedProgress) {
  return { ...form.options.defaultValues, ...saved.values };
}

/**
 * 복원할 스텝 위치. 저장된 스텝을 id로 찾되(노션 폼 구조가 바뀌면 순서가 달라진다),
 * 앞에 아직 완료되지 않은 스텝이 있으면 거기서 멈춘다.
 */
export function resolveRestoredStep<TFormApi extends AnyFormApi>(
  steps: StepDefinition<TFormApi>[],
  stepId: string,
  values: TFormApi["state"]["values"]
): number {
  const savedIndex = steps.findIndex((step) => step.id === stepId);
  if (savedIndex === -1) return 0;
  const firstIncomplete = steps.findIndex((step) => !step.canProceed(values));
  return firstIncomplete === -1 ? savedIndex : Math.min(savedIndex, firstIncomplete);
}

/** keepDefaultValues가 없으면 다음 렌더의 form.update()가 복원한 값을 원래 기본값으로 되돌린다. */
export function restoreValues(form: AnyFormApi, saved: PersistedProgress) {
  form.reset(mergeSavedValues(form, saved), { keepDefaultValues: true });
}
