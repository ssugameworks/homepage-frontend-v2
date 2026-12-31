import { describe, expect, it } from "vitest";
import { formatTimeLeft, getDeadline, isLastMinutes } from "./deadline";

const deadline = Date.parse("2026-01-12T00:00:00+09:00");

describe("getDeadline", () => {
  it("마감일 밤 12시를 한국 시간으로 준다", () => {
    expect(getDeadline("2026.01.10 ~ 2026.01.11")).toBe(deadline);
  });

  it("마감 시각을 정했으면 한국 시간으로 그 시각을 준다", () => {
    expect(getDeadline("2026.01.10 ~ 2026.01.11 15:00")).toBe(
      Date.parse("2026-01-11T15:00:00+09:00")
    );
  });

  it("마감일이 없으면 null을 준다", () => {
    expect(getDeadline("2026.01.10")).toBeNull();
    expect(getDeadline("")).toBeNull();
  });
});

describe("formatTimeLeft", () => {
  it("12시간보다 많이 남았으면 보여 주지 않는다", () => {
    expect(formatTimeLeft(deadline, deadline - 43_200_001)).toBeNull();
    expect(formatTimeLeft(deadline, deadline - 43_200_000)).toBe("12:00:00");
  });

  it("남은 시간을 시, 분, 초로 보여 준다", () => {
    expect(formatTimeLeft(deadline, Date.parse("2026-01-11T18:27:50+09:00"))).toBe("05:32:10");
  });

  it("마지막 1초까지 보여 주고 마감되면 사라진다", () => {
    expect(formatTimeLeft(deadline, deadline - 1)).toBe("00:00:01");
    expect(formatTimeLeft(deadline, deadline)).toBeNull();
  });
});

describe("isLastMinutes", () => {
  it("10분 남은 순간부터 true다", () => {
    expect(isLastMinutes(deadline, deadline - 600_001)).toBe(false);
    expect(isLastMinutes(deadline, deadline - 600_000)).toBe(true);
  });
});
