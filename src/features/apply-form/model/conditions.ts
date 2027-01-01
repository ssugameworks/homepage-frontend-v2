import type { NotionFieldSpec } from "./types";

/**
 * 지금까지 고른 답에 맞는 질문만 남긴다. 조건으로 삼은 질문이 숨으면 그 아래 질문도 숨는다.
 * 서버도 functions/api/_lib/activityForm.ts의 getAskedFields로 똑같이 판단한다.
 */
export function getAskedFields(
  fields: NotionFieldSpec[],
  answers: Record<string, unknown>
): NotionFieldSpec[] {
  const askedIds = new Set<string>();
  return fields.filter(({ id, showIf }) => {
    if (showIf) {
      const picked = [answers[showIf.fieldId]].flat();
      if (!askedIds.has(showIf.fieldId)) return false;
      if (!showIf.values.some((value) => picked.includes(value))) return false;
    }
    askedIds.add(id);
    return true;
  });
}
