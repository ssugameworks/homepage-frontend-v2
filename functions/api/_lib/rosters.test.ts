import { describe, expect, it } from "vitest";
import type { NotionPage } from "./notion";
import { toRosters } from "./rosters";

const row = (name: string, role: string | null, year: number | null): NotionPage => ({
  id: name,
  properties: {
    이름: { title: [{ plain_text: name }] },
    직책: { select: role ? { name: role } : null },
    연도: { number: year },
  },
});

describe("임원진 명단", () => {
  it("줄 순서와 상관없이 최근 연도부터 해마다 묶는다", () => {
    expect(
      toRosters([row("가", "회장", 2026), row("나", "회장", 2027), row("다", "총무", 2026)])
    ).toEqual([
      { year: 2027, executives: [{ name: "나", role: "회장" }] },
      {
        year: 2026,
        executives: [
          { name: "가", role: "회장" },
          { name: "다", role: "총무" },
        ],
      },
    ]);
  });

  it.each([
    ["이름", row(" ", "회장", 2027)],
    ["직책", row("가", null, 2027)],
    ["연도", row("가", "회장", null)],
  ])("%s 칸이 비었으면 뺀다", (_, incomplete) => {
    expect(toRosters([incomplete])).toEqual([]);
  });
});
