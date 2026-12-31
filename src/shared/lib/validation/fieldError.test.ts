import { describe, expect, it } from "vitest";
import { fieldError, fieldValidators } from "./fieldError";
import { studentIdSchema } from "./studentId";

const { onBlur, onSubmit } = fieldValidators(studentIdSchema);
const field = (value: string, errors: unknown[]) => ({ state: { value, meta: { errors } } });

describe("fieldValidators", () => {
  it("빈 칸은 지나갈 때가 아니라 다음을 눌렀을 때 알린다", () => {
    expect(onBlur({ value: "" })).toBeUndefined();
    expect(onSubmit({ value: "" })).toBeTruthy();
  });

  it("잘못 쓴 값은 칸을 벗어날 때 알린다", () => {
    expect(onBlur({ value: "2024" })).toBeTruthy();
    expect(onBlur({ value: "20241234" })).toBeUndefined();
  });
});

describe("fieldError", () => {
  it("아직 알리지 않은 오류는 보여 주지 않는다", () => {
    expect(fieldError(field("2024", []), studentIdSchema)).toBeUndefined();
  });

  it("알린 오류는 값을 고치는 즉시 사라진다", () => {
    expect(fieldError(field("2024", ["오류"]), studentIdSchema)).toBeTruthy();
    expect(fieldError(field("20241234", ["오류"]), studentIdSchema)).toBeUndefined();
  });
});
