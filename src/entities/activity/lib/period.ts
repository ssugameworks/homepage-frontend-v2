import dayjs from "dayjs";
import type { ActivityListItem } from "../model/types";

const WEEKDAY_KO = ["일", "월", "화", "수", "목", "금", "토"];

// 날짜 포맷 헬퍼 ("2026-08-01" -> "08/01 (금)")
export const formatDate = (dateStr: string) => {
  const [, month, day] = dateStr.split("-");
  return `${month}/${day} (${WEEKDAY_KO[dayjs(dateStr).day()]})`;
};
export const formatPeriod = (start: string, end: string) =>
  `${formatDate(start)} ~ ${formatDate(end)}`;

/** "2026-01-10" -> "1월 10일 (토)" */
export const formatDay = (dateStr: string) => {
  const date = dayjs(dateStr);
  return `${date.month() + 1}월 ${date.date()}일 (${WEEKDAY_KO[date.day()]})`;
};

/** 활동하는 날. 하루짜리면 날짜 하나만, 날짜가 비어 있으면 빈 문자열을 준다. */
export const formatActivityDays = ({
  activityStartDate: start,
  activityEndDate: end,
}: Pick<ActivityListItem, "activityStartDate" | "activityEndDate">) => {
  const days = [...new Set([start, end])].filter(Boolean);
  return days.map(formatDay).join(" ~ ");
};

export type ActivitySummary = {
  applyPeriod: string;
  activityPeriod: string;
  location: string;
  description: string;
};

/** ActivityCard 목록 데이터를 ApplyPage의 활동 정보 카드가 쓰는 형태로 변환한다. */
export function toActivitySummary(activity: ActivityListItem): ActivitySummary {
  return {
    applyPeriod: formatPeriod(activity.applyStartDate, activity.applyEndDate),
    activityPeriod: formatPeriod(activity.activityStartDate, activity.activityEndDate),
    location: activity.location,
    description: activity.description,
  };
}
