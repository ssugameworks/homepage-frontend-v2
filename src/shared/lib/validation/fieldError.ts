import type { z } from "zod";

function firstMessage(schema: z.ZodType, value: unknown) {
  return schema.safeParse(value).error?.issues[0]?.message;
}

/**
 * 텍스트는 칸을 벗어날 때, 비어 있거나 고르지 않은 답은 "다음"을 눌렀을 때 알린다.
 * 아직 답하지 않은 칸을 지나가기만 했는데 오류가 뜨지 않게 하기 위해서다.
 */
export function fieldValidators(schema: z.ZodType) {
  return {
    onBlur: ({ value }: { value: unknown }) =>
      value === "" ? undefined : firstMessage(schema, value),
    onSubmit: ({ value }: { value: unknown }) => firstMessage(schema, value),
  };
}

type FieldLike = { state: { value: unknown; meta: { errors: unknown[] } } };

/** 화면에 보여 줄 오류. 한 번 알린 오류는 고치는 즉시 사라지도록 지금 값으로 다시 계산한다. */
export function fieldError(field: FieldLike, schema: z.ZodType): string | undefined {
  return field.state.meta.errors.length > 0 ? firstMessage(schema, field.state.value) : undefined;
}
