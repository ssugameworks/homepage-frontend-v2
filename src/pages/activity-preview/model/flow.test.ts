import { describe, expect, it } from "vitest";
import type { NotionFieldSpec } from "@/features/apply-form";
import { toFlowRows } from "./flow";

const field = (id: string, parent?: string, ...values: string[]): NotionFieldSpec => ({
  id,
  label: id,
  required: true,
  kind: "single_choice",
  options: ["예", "아니요"],
  showIf: parent ? { fieldId: parent, values } : undefined,
});

/** 줄마다 "이름@자리: 지나는 갈래"로 적는다. 0>1은 0번에서 갈라져 나온 1번, 1>0은 0번으로 합쳐지는 1번이다. */
const draw = (...fields: NotionFieldSpec[]) =>
  toFlowRows(fields).map((row) => {
    const name = row.kind === "question" ? row.field.id : row.values.join("/");
    const lanes = row.lanes.map(
      ({ column, from, to }) =>
        `${from === undefined ? "" : `${from}>`}${column}${to === undefined ? "" : `>${to}`}`
    );
    return `${name}@${row.column}: ${lanes.join(" ")}`;
  });

describe("toFlowRows", () => {
  it("같은 질문의 갈래는 함께 갈라지고 함께 합쳐진다", () => {
    expect(draw(field("a"), field("b", "a", "예"), field("c", "a", "아니요"), field("d"))).toEqual([
      "a@0: 0",
      "예@1: 0>1 0>2",
      "b@1: 1 2",
      "아니요@2: 1 2",
      "c@2: 1>0 2>0",
      "d@0: 0",
    ]);
  });

  it("갈래가 없는 답이 있으면 가운데 줄도 이어진다", () => {
    expect(draw(field("a"), field("b", "a", "예"), field("c"))).toEqual([
      "a@0: 0",
      "예@1: 0 0>1",
      "b@1: 0 1>0",
      "c@0: 0",
    ]);
  });

  it("갈래 안에서 또 갈라지면 그 갈래에서만 갈라진다", () => {
    expect(
      draw(
        field("a"),
        field("b", "a", "예"),
        field("c", "b", "예"),
        field("d", "a", "아니요"),
        field("e")
      )
    ).toEqual([
      "a@0: 0",
      "예@1: 0>1 0>3",
      "b@1: 1 3",
      "예@2: 1 1>2 3",
      "c@2: 1 2>1 3",
      "아니요@3: 1 3",
      "d@3: 1>0 3>0",
      "e@0: 0",
    ]);
  });
});
