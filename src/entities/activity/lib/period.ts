import dayjs from "dayjs";
import type { ActivityListItem } from "../model/types";

const WEEKDAY_KO = ["일", "월", "화", "수", "목", "금", "토"];

/** "2026-01-10T15:30" -> "오후 3시 30분" */
const formatTime = (value: string) => {
  const [hour = 0, minute = 0] = value.slice(11).split(":").map(Number);
  return `${hour < 12 ? "오전" : "오후"} ${hour % 12 || 12}시${minute ? ` ${minute}분` : ""}`;
};

/** "2026-01-10" -> "1월 10일 (토)". 시각이 있으면 뒤에 "오후 3시"를 붙인다. */
export const formatDay = (value: string) => {
  const date = dayjs(value.slice(0, 10));
  const day = `${date.month() + 1}월 ${date.date()}일 (${WEEKDAY_KO[date.day()]})`;
  return value.includes("T") ? `${day} ${formatTime(value)}` : day;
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
  isClosed?: boolean;
  activityPeriod: string;
  location: string;
  description: string;
  imageUrl: string;
};

const toPeriod = (start: string, end: string) =>
  [start, end || start].map((date) => date.replaceAll("-", ".").replace("T", " ")).join(" ~ ");

/** 신청 폼 API가 주는 기간("2026.01.10 ~ 2026.01.11 15:00")을 목록의 날짜와 같은 형태로 나눈다. */
export const parsePeriod = (period: string) => {
  const [start = "", end = start] = period
    .split("~")
    .map((day) => day.trim().replaceAll(".", "-").replace(" ", "T"));
  return { start, end };
};

/** 기간을 읽기 쉽게 바꾼다. 하루 안에 시작하고 끝나면 날짜를 한 번만 쓴다. */
export const formatPeriodText = (period: string) => {
  const { start, end } = parsePeriod(period);
  if (!start) return "";
  if (start === end) return formatDay(start);
  if (start.slice(0, 10) !== end.slice(0, 10)) return `${formatDay(start)} ~ ${formatDay(end)}`;
  if (!end.includes("T")) return `${formatDay(start)}부터`;
  return start.includes("T") ? `${formatDay(start)} ~ ${formatTime(end)}` : `${formatDay(end)}까지`;
};

/** 목록에서 받은 활동을 신청 폼 API와 같은 형태로 바꾼다. */
export function toActivitySummary(activity: ActivityListItem): ActivitySummary {
  return {
    applyPeriod: toPeriod(activity.applyStartDate, activity.applyEndDate),
    isClosed: activity.isClosed,
    activityPeriod: toPeriod(activity.activityStartDate, activity.activityEndDate),
    location: activity.location,
    description: activity.description,
    imageUrl: activity.imageUrl,
  };
}
