import { describe, expect, it } from "vitest";
import type { Executive } from "../model/types";
import { groupByRole } from "./groupByRole";

const person = (name: string, role: string): Executive => ({
  id: name,
  name,
  role,
  department: "글로벌미디어학부",
  studentId: "24학번",
});

describe("groupByRole", () => {
  it("입력 순서와 상관없이 회장, 부회장, 총무, 운영진 순으로 묶는다", () => {
    const groups = groupByRole([
      person("가", "운영진"),
      person("나", "총무"),
      person("다", "부회장"),
      person("라", "회장"),
      person("마", "부회장"),
    ]);
    expect(groups.map(({ role, members }) => [role, members.map(({ name }) => name)])).toEqual([
      ["회장", ["라"]],
      ["부회장", ["다", "마"]],
      ["총무", ["나"]],
      ["운영진", ["가"]],
    ]);
  });

  it("같은 직책은 입력 순서와 상관없이 가나다순으로 놓는다", () => {
    const [group] = groupByRole([
      person("홍길동", "부회장"),
      person("김철수", "부회장"),
      person("이영희", "부회장"),
    ]);
    expect(group?.members.map(({ name }) => name)).toEqual(["김철수", "이영희", "홍길동"]);
  });

  it("모르는 직책은 버리지 않고 맨 뒤에 둔다", () => {
    const groups = groupByRole([person("가", "고문"), person("나", "운영진")]);
    expect(groups.map(({ role }) => role)).toEqual(["운영진", "고문"]);
  });
});
