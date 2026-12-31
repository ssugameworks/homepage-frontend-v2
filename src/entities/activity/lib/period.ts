import dayjs from "dayjs";
import type { ActivityListItem } from "../model/types";

const WEEKDAY_KO = ["일", "월", "화", "수", "목", "금", "토"];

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
  imageUrl: string;
};

const toPeriod = (start: string, end: string) =>
  [start, end || start].map((date) => date.replaceAll("-", ".")).join(" ~ ");

/** 신청 폼 API가 주는 기간("2026.01.10 ~ 2026.01.11")을 읽기 쉽게 바꾼다. 하루짜리면 날짜 하나만 준다. */
export const formatPeriodText = (period: string) => {
  const days = [...new Set(period.split("~").map((day) => day.trim()))].filter(Boolean);
  return days.map((day) => formatDay(day.replaceAll(".", "-"))).join(" ~ ");
};

/** 목록에서 받은 활동을 신청 폼 API와 같은 형태로 바꾼다. */
export function toActivitySummary(activity: ActivityListItem): ActivitySummary {
  return {
    applyPeriod: toPeriod(activity.applyStartDate, activity.applyEndDate),
    activityPeriod: toPeriod(activity.activityStartDate, activity.activityEndDate),
    location: activity.location,
    description: activity.description,
    imageUrl: activity.imageUrl,
  };
}
