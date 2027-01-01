import { describe, expect, it } from "vitest";
import { findClosestText } from "./closestText";

describe("findClosestText", () => {
  it("모음 하나나 띄어쓰기가 다른 후보를 찾는다", () => {
    expect(findClosestText("맨토", ["멘티", "멘토"])).toBe("멘토");
    expect(findClosestText("안다녀요", ["다녀요", "안 다녀요"])).toBe("안 다녀요");
  });

  it("비슷한 후보가 없으면 제안하지 않는다", () => {
    expect(findClosestText("운영진", ["멘토", "멘티"])).toBeNull();
    expect(findClosestText("멘토", [])).toBeNull();
  });
});
