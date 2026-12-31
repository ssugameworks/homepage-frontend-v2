import dayjs from "dayjs";
import type { ActivityListItem } from "../model/types";

export type ApplyStatus = "open" | "before" | "closed";

/** 날짜는 모두 KST 기준 "YYYY-MM-DD"라서 문자열로 비교한다. */
export function getApplyStatus(activity: ActivityListItem, today: string): ApplyStatus {
  if (activity.applyEndDate < today) return "closed";
  return activity.applyStartDate > today ? "before" : "open";
}

/**
 * 신청도 활동도 끝났으면 true. 신청만 끝나고 활동이 남았으면 아직 지난 활동이 아니다.
 * 날짜를 하나도 정하지 않은 활동은 예정된 활동으로 본다.
 */
export function isPastActivity(activity: ActivityListItem, today: string): boolean {
  if (!activity.applyEndDate && !activity.activityEndDate) return false;
  return activity.applyEndDate < today && activity.activityEndDate < today;
}

export function getDaysLeft(activity: ActivityListItem, today: string): number {
  return dayjs(activity.applyEndDate).diff(dayjs(today), "day");
}

const STATUS_ORDER: Record<ApplyStatus, number> = { open: 0, before: 1, closed: 2 };

/** 지금 신청할 수 있는 활동을 마감이 가까운 순서로 먼저, 이어서 신청 전과 신청이 끝난 활동을 놓는다. */
export function sortUpcoming(activities: ActivityListItem[], today: string): ActivityListItem[] {
  const dateOf = (activity: ActivityListItem, status: ApplyStatus) =>
    ({
      open: activity.applyEndDate,
      before: activity.applyStartDate,
      closed: activity.activityStartDate,
    })[status];

  return activities.toSorted((a, b) => {
    const [statusA, statusB] = [getApplyStatus(a, today), getApplyStatus(b, today)];
    return (
      STATUS_ORDER[statusA] - STATUS_ORDER[statusB] ||
      dateOf(a, statusA).localeCompare(dateOf(b, statusB))
    );
  });
}

export type ActivityYear = { year: string; items: ActivityListItem[] };

/** 활동한 해끼리 최신순으로 묶는다. 활동일이 비어 있으면 신청 마감일을 쓴다. */
export function groupByYear(activities: ActivityListItem[]): ActivityYear[] {
  const dateOf = (activity: ActivityListItem) =>
    activity.activityStartDate || activity.applyEndDate;
  const years: ActivityYear[] = [];
  for (const activity of activities.toSorted((a, b) => dateOf(b).localeCompare(dateOf(a)))) {
    const year = dateOf(activity).slice(0, 4);
    const current = years.at(-1);
    if (current?.year === year) current.items.push(activity);
    else years.push({ year, items: [activity] });
  }
  return years;
}
