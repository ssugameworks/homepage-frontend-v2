import { describe, expect, it } from "vitest";
import type { ActivityFieldSpec } from "./activityForm";
import {
  ActivityFormConfigError,
  readActivityField,
  toActivityFieldSpec,
  validateActivityAnswers,
} from "./activityForm";

describe("toActivityFieldSpec", () => {
  it("한글 타입과 예전 영어 타입을 같은 질문으로 읽는다", () => {
    const kindOf = (name: string) =>
      toActivityFieldSpec({
        id: "a",
        properties: { 라벨: { title: [{ plain_text: "질문" }] }, 타입: { select: { name } } },
      }).kind;

    expect(["하나 선택", "single_choice", "긴 글"].map(kindOf)).toEqual([
      "single_choice",
      "single_choice",
      "long_text",
    ]);
  });

  it("지원하지 않는 Notion 질문 타입을 거부한다", () => {
    const row = {
      id: "unsupported",
      properties: {
        라벨: { title: [{ plain_text: "날짜" }] },
        타입: { select: { name: "date" } },
      },
    };

    expect(() => toActivityFieldSpec(row)).toThrow(ActivityFormConfigError);
  });
});

describe("readActivityField", () => {
  it("덜 적은 질문은 신청서에서 뺀다", () => {
    const read = (label: string, type: string | null, options = "") =>
      readActivityField({
        id: "a",
        properties: {
          라벨: { title: [{ plain_text: label }] },
          타입: { select: type ? { name: type } : null },
          옵션: { rich_text: [{ plain_text: options }] },
        },
      });

    expect(read("", null)).toBeNull();
    expect(read("이유", null)).toBeNull();
    expect(read("분야", "하나 선택")).toBeNull();
    expect(read("분야", "하나 선택", "기획, 디자인")?.options).toEqual(["기획", "디자인"]);
  });
});

describe("validateActivityAnswers", () => {
  it("질문이 없는 활동은 빈 답변을 허용한다", () => {
    expect(validateActivityAnswers([], {})).toBeNull();
  });

  it("글자수 제한은 긴 글에만 쓴다", () => {
    const field = { id: "a", label: "질문", required: true, minLength: 3, maxLength: 5 };
    expect(validateActivityAnswers([{ ...field, kind: "short_text" }], { a: "네" })).toBeNull();
    expect(validateActivityAnswers([{ ...field, kind: "long_text" }], { a: "네" })).not.toBeNull();
    expect(
      validateActivityAnswers([{ ...field, kind: "long_text" }], { a: "여섯글자예요" })
    ).not.toBeNull();
  });

  it("선택 질문은 답변하지 않아도 된다", () => {
    const fields: ActivityFieldSpec[] = [
      {
        id: "motivation",
        label: "지원 동기",
        kind: "long_text",
        required: false,
      },
    ];

    expect(validateActivityAnswers(fields, {})).toBeNull();
    expect(validateActivityAnswers(fields, { motivation: "   " })).toBeNull();
  });

  it("필수 텍스트 질문은 공백만 있는 답변을 거부한다", () => {
    const fields: ActivityFieldSpec[] = [
      {
        id: "motivation",
        label: "지원 동기",
        kind: "long_text",
        required: true,
      },
    ];

    expect(validateActivityAnswers(fields, { motivation: "   " })).toBe(
      "지원 동기의 답변을 확인해 주세요"
    );
  });

  it("텍스트 길이 제한은 앞뒤 공백을 제외하고 검사한다", () => {
    const fields: ActivityFieldSpec[] = [
      {
        id: "motivation",
        label: "지원 동기",
        kind: "long_text",
        required: true,
        minLength: 3,
      },
    ];

    expect(validateActivityAnswers(fields, { motivation: "  ab  " })).toBe(
      "지원 동기의 답변을 확인해 주세요"
    );
    expect(validateActivityAnswers(fields, { motivation: "  abc  " })).toBeNull();
  });

  it("필수 선택 질문은 노션에 정의된 선택지만 허용한다", () => {
    const fields: ActivityFieldSpec[] = [
      {
        id: "part",
        label: "파트",
        kind: "single_choice",
        required: true,
        options: ["기획", "개발"],
      },
    ];

    expect(validateActivityAnswers(fields, { part: "개발" })).toBeNull();
    expect(validateActivityAnswers(fields, { part: "디자인" })).toBe("파트의 답변을 확인해 주세요");
  });

  it("해당 활동에 없는 질문 ID를 거부한다", () => {
    expect(validateActivityAnswers([], { unknown: "answer" })).toBe(
      "유효하지 않은 질문이 포함되어 있어요"
    );
  });
});
