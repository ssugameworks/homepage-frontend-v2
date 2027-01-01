import { describe, expect, it } from "vitest";
import { applyPeriod, applyStatus, formatPeriod } from "./notion";

const page = (start: string, end: string | null) => ({
  id: "a",
  properties: { 신청기간: { date: { start, end } } },
});

describe("상태를 마감으로 바꾼 활동", () => {
  it("신청기간이 남았거나 비어 있어도 닫는다", () => {
    const closed = { 상태: { select: { name: "마감" } } };
    const dated = page("2027-01-01", "2027-01-10");
    const now = "2027-01-02T12:00:00+09:00";
    expect(applyStatus(dated, now)).toBe("open");
    expect(applyStatus({ ...dated, properties: { ...dated.properties, ...closed } }, now)).toBe(
      "closed"
    );
    expect(applyStatus({ id: "a", properties: closed }, now)).toBe("closed");
  });
});

describe("신청 기간", () => {
  it("날짜만 적으면 한국 시간으로 마감일 밤 12시까지 받는다", () => {
    const dated = page("2027-01-01", "2027-01-02");
    expect(formatPeriod(applyPeriod(dated))).toBe("2027.01.01 ~ 2027.01.02");
    expect(applyStatus(dated, "2026-12-31T23:59:59+09:00")).toBe("before");
    expect(applyStatus(dated, "2027-01-01T00:00:00+09:00")).toBe("open");
    expect(applyStatus(dated, "2027-01-02T23:59:59+09:00")).toBe("open");
    expect(applyStatus(dated, "2027-01-03T00:00:00+09:00")).toBe("closed");
  });

  it("시각을 적으면 그 시각에 닫고, 0시 시작은 날짜만 쓴다", () => {
    const timed = page("2027-01-01T00:00:00.000+09:00", "2027-01-01T15:00:00.000+09:00");
    expect(formatPeriod(applyPeriod(timed))).toBe("2027.01.01 ~ 2027.01.01 15:00");
    expect(applyStatus(timed, "2027-01-01T14:59:59+09:00")).toBe("open");
    expect(applyStatus(timed, "2027-01-01T15:00:00+09:00")).toBe("closed");
  });

  it("오전 9시 전이나 다른 시간대로 적혀도 한국 날짜로 읽는다", () => {
    expect(applyPeriod(page("2027-01-01T08:00:00+09:00", "2027-01-01T15:30:00Z"))).toEqual({
      start: "2027-01-01T08:00",
      end: "2027-01-02T00:30",
    });
  });

  it("기간이 없으면 막지 않고, 종료일이 없으면 시작만 본다", () => {
    expect(applyStatus({ id: "a", properties: {} })).toBe("open");
    expect(applyStatus(page("2027-01-01T10:00:00+09:00", null), "2027-01-01T09:59:00+09:00")).toBe(
      "before"
    );
    expect(applyStatus(page("2027-01-01T10:00:00+09:00", null), "2027-01-01T10:00:00+09:00")).toBe(
      "open"
    );
  });
});
