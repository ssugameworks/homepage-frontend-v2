import { describe, expect, it } from "vitest";
import { formatPeriodText } from "./period";

describe("formatPeriodText", () => {
  it("날짜만 있으면 날짜만 쓴다", () => {
    expect(formatPeriodText("2027.01.01 ~ 2027.01.01")).toBe("1월 1일 (금)");
    expect(formatPeriodText("2027.01.01 ~ 2027.01.06")).toBe("1월 1일 (금) ~ 1월 6일 (수)");
    expect(formatPeriodText("")).toBe("");
  });

  it("마감 시각이 있으면 함께 쓴다", () => {
    expect(formatPeriodText("2027.01.01 ~ 2027.01.01 15:00")).toBe("1월 1일 (금) 오후 3시까지");
    expect(formatPeriodText("2027.01.01 ~ 2027.01.06 23:59")).toBe(
      "1월 1일 (금) ~ 1월 6일 (수) 오후 11시 59분"
    );
    expect(formatPeriodText("2027.01.01 10:00 ~ 2027.01.01 12:30")).toBe(
      "1월 1일 (금) 오전 10시 ~ 오후 12시 30분"
    );
  });
});
