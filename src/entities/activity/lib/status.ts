import dayjs from "dayjs";
import type { ActivityListItem } from "../model/types";

export type ApplyStatus = "open" | "before" | "closed";

/** 시각을 정했으면 그 시각에, 날짜만 정했으면 그날 밤 12시에 끝난다. */
const hasEnded = (end: string, now: string) =>
  end.includes("T") ? end <= now : end < now.slice(0, 10);

/** 값은 모두 KST 기준 "YYYY-MM-DD" 또는 "YYYY-MM-DDTHH:mm"이라서 문자열로 비교한다. */
export function getApplyStatus(
  {
    applyStartDate,
    applyEndDate,
    isClosed,
  }: Pick<ActivityListItem, "applyStartDate" | "applyEndDate" | "isClosed">,
  now: string
): ApplyStatus {
  if (isClosed || hasEnded(applyEndDate, now)) return "closed";
  return applyStartDate > now ? "before" : "open";
}

/**
 * 신청도 활동도 끝났으면 true. 신청만 끝나고 활동이 남았으면 아직 지난 활동이 아니다.
 * 날짜를 하나도 정하지 않은 활동은 예정된 활동으로 본다.
 */
export function isPastActivity(activity: ActivityListItem, now: string): boolean {
  if (!activity.applyEndDate && !activity.activityEndDate) return false;
  const applyEnded = activity.isClosed || hasEnded(activity.applyEndDate, now);
  return applyEnded && hasEnded(activity.activityEndDate, now);
}

export function getDaysLeft(activity: ActivityListItem, now: string): number {
  return dayjs(activity.applyEndDate.slice(0, 10)).diff(dayjs(now.slice(0, 10)), "day");
}

const STATUS_ORDER: Record<ApplyStatus, number> = { open: 0, before: 1, closed: 2 };

/** 지금 신청할 수 있는 활동을 마감이 가까운 순서로 먼저, 이어서 신청 전과 신청이 끝난 활동을 놓는다. */
export function sortUpcoming(activities: ActivityListItem[], now: string): ActivityListItem[] {
  const dateOf = (activity: ActivityListItem, status: ApplyStatus) =>
    ({
      // 날짜만 정한 활동은 그날 밤 12시에 끝나므로, 같은 날 시각을 정한 활동보다 뒤에 놓는다.
      open: activity.applyEndDate.padEnd(16, "T24:00"),
      before: activity.applyStartDate,
      closed: activity.activityStartDate,
    })[status];

  return activities.toSorted((a, b) => {
    const [statusA, statusB] = [getApplyStatus(a, now), getApplyStatus(b, now)];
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
