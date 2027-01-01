import { describe, expect, it } from "vitest";
import type { ActivityListItem } from "../model/types";
import { getApplyStatus, groupByYear, isPastActivity, sortUpcoming } from "./status";

const TODAY = "2026-12-31";

const activity = (id: string, dates: Partial<ActivityListItem>): ActivityListItem => ({
  id,
  slug: id,
  title: id,
  applyStartDate: "2026-12-01",
  applyEndDate: "2027-01-05",
  activityStartDate: "2027-01-10",
  activityEndDate: "2027-01-10",
  location: "",
  description: "",
  imageUrl: "",
  ...dates,
});

describe("활동 상태", () => {
  it("신청 시작일과 마감일 당일에는 신청할 수 있다", () => {
    expect(getApplyStatus(activity("a", { applyStartDate: TODAY }), TODAY)).toBe("open");
    expect(getApplyStatus(activity("a", { applyEndDate: TODAY }), TODAY)).toBe("open");
    expect(getApplyStatus(activity("a", { applyStartDate: "2027-01-01" }), TODAY)).toBe("before");
    expect(getApplyStatus(activity("a", { applyEndDate: "2026-12-30" }), TODAY)).toBe("closed");
  });

  it("운영진이 마감하면 신청기간이 남아도 닫고, 활동이 끝나야 지난 활동이 된다", () => {
    const closed = activity("a", { isClosed: true });
    expect(getApplyStatus(closed, TODAY)).toBe("closed");
    expect(isPastActivity(closed, TODAY)).toBe(false);
    expect(isPastActivity({ ...closed, activityEndDate: "2026-12-30" }, TODAY)).toBe(true);
  });

  it("시각을 정한 활동은 그 시각에 열고 닫는다", () => {
    const timed = activity("a", {
      applyStartDate: "2026-12-31T10:00",
      applyEndDate: "2026-12-31T15:00",
    });
    expect(getApplyStatus(timed, "2026-12-31T09:59")).toBe("before");
    expect(getApplyStatus(timed, "2026-12-31T10:00")).toBe("open");
    expect(getApplyStatus(timed, "2026-12-31T14:59")).toBe("open");
    expect(getApplyStatus(timed, "2026-12-31T15:00")).toBe("closed");
  });

  it("날짜만 정한 활동은 시작일 0시부터 마감일 밤 12시까지 받는다", () => {
    const dated = activity("a", { applyStartDate: TODAY, applyEndDate: TODAY });
    expect(getApplyStatus(dated, "2026-12-31T00:00")).toBe("open");
    expect(getApplyStatus(dated, "2026-12-31T23:59")).toBe("open");
    expect(getApplyStatus(dated, "2027-01-01T00:00")).toBe("closed");
  });

  it("신청만 끝나고 활동이 남았으면 지난 활동이 아니다", () => {
    const closed = { applyEndDate: "2026-12-20" };
    expect(isPastActivity(activity("a", closed), TODAY)).toBe(false);
    expect(isPastActivity(activity("a", { ...closed, activityEndDate: TODAY }), TODAY)).toBe(false);
    expect(isPastActivity(activity("a", { ...closed, activityEndDate: "2026-12-30" }), TODAY)).toBe(
      true
    );
  });

  it("날짜를 하나도 정하지 않은 활동은 지난 활동이 아니다", () => {
    const undated = {
      applyStartDate: "",
      applyEndDate: "",
      activityStartDate: "",
      activityEndDate: "",
    };
    expect(isPastActivity(activity("a", undated), TODAY)).toBe(false);
  });

  it("신청할 수 있는 활동을 마감순으로 먼저 놓는다", () => {
    const sorted = sortUpcoming(
      [
        activity("closed", { applyEndDate: "2026-12-20" }),
        activity("before", { applyStartDate: "2027-01-01" }),
        activity("later", { applyEndDate: "2027-01-09" }),
        activity("soon", { applyEndDate: "2027-01-01" }),
      ],
      TODAY
    );
    expect(sorted.map(({ id }) => id)).toEqual(["soon", "later", "before", "closed"]);
  });

  it("활동한 해끼리 한 번씩만 묶는다", () => {
    const years = groupByYear([
      activity("a", { activityStartDate: "2025-03-01" }),
      activity("b", { activityStartDate: "2026-05-01" }),
      activity("c", { activityStartDate: "2025-11-01" }),
      activity("d", { activityStartDate: "", applyEndDate: "2026-02-01" }),
    ]);
    expect(years.map(({ year, items }) => [year, items.map(({ id }) => id)])).toEqual([
      ["2026", ["b", "d"]],
      ["2025", ["c", "a"]],
    ]);
  });
});
