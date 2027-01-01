import { describe, expect, it } from "vitest";
import { getAskedFields } from "./conditions";
import type { NotionFieldSpec } from "./types";

const field = (id: string, showIf?: NotionFieldSpec["showIf"]): NotionFieldSpec => ({
  id,
  label: id,
  required: true,
  kind: "single_choice",
  showIf,
});

const fields = [
  field("role"),
  field("career", { fieldId: "role", values: ["멘토", "운영진"] }),
  field("company", { fieldId: "career", values: ["있어요"] }),
  field("comment"),
];
const asked = (answers: Record<string, unknown>) =>
  getAskedFields(fields, answers).map(({ id }) => id);

describe("getAskedFields", () => {
  it("고른 답에 맞는 질문만 묻는다", () => {
    expect(asked({})).toEqual(["role", "comment"]);
    expect(asked({ role: "운영진" })).toEqual(["role", "career", "comment"]);
    expect(asked({ role: ["멘티", "멘토"] })).toEqual(["role", "career", "comment"]);
  });

  it("조건으로 삼은 질문이 숨으면 남아 있는 답과 상관없이 함께 숨는다", () => {
    expect(asked({ role: "멘토", career: "있어요" })).toContain("company");
    expect(asked({ role: "멘티", career: "있어요" })).toEqual(["role", "comment"]);
  });
});
