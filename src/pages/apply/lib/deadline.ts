const SECOND = 1000;
const HOUR = 60 * 60 * SECOND;
/** 마감이 이만큼 남았을 때부터 남은 시간을 보여 준다. */
const COUNTDOWN_WINDOW = 12 * HOUR;

/**
 * 신청 기간의 마감 시각. "2026.01.10 ~ 2026.01.11 15:00"처럼 시각이 있으면 한국 시간으로 그 시각이고,
 * 날짜만 있으면 마감일 당일까지 받으므로 그날 밤 12시다.
 */
export function getDeadline(applyPeriod: string): number | null {
  const match = applyPeriod.match(/~\s*(\d{4})\.(\d{2})\.(\d{2})(?: (\d{2}:\d{2}))?\s*$/);
  if (!match) return null;
  const [, year, month, day, time] = match;
  const deadline = Date.parse(`${year}-${month}-${day}T${time ?? "00:00"}:00+09:00`);
  if (Number.isNaN(deadline)) return null;
  return time ? deadline : deadline + 24 * HOUR;
}

/** 마감까지 12시간 이내일 때만 "05:32:10" 형식으로 남은 시간을 준다. 그 밖에는 null이다. */
export function formatTimeLeft(deadline: number, now: number): string | null {
  const left = deadline - now;
  if (left <= 0 || left > COUNTDOWN_WINDOW) return null;
  const seconds = Math.ceil(left / SECOND);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

/** 마감이 10분도 남지 않았는지. */
export function isLastMinutes(deadline: number, now: number): boolean {
  return deadline - now <= 10 * 60 * SECOND;
}
