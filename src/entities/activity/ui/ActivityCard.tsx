import { Link } from "react-router-dom";
import { applyFormPath } from "@/shared/config";
import { todayKstDateString } from "@/shared/lib";
import { formatActivityDays, formatDay } from "../lib/period";
import { getApplyStatus, getDaysLeft } from "../lib/status";
import type { ActivityListItem } from "../model/types";
import ActivityPoster from "./ActivityPoster";

/** 마감이 이만큼 남았을 때부터 빨간색으로 알린다. */
const URGENT_DAYS = 3;

function ApplyStatusText({ activity, today }: { activity: ActivityListItem; today: string }) {
  if (!activity.applyEndDate) return <>신청 일정을 정하고 있어요</>;

  const status = getApplyStatus(activity, today);
  if (status === "before") return <>{formatDay(activity.applyStartDate)}부터 신청</>;
  if (status === "closed") return <>신청이 끝났어요</>;

  const daysLeft = getDaysLeft(activity, today);
  return (
    <>
      {formatDay(activity.applyEndDate)}까지 신청 ·{" "}
      <span
        className={
          daysLeft <= URGENT_DAYS
            ? "font-bold text-[color-mix(in_srgb,var(--color-accent-red)_88%,black)]"
            : undefined
        }
      >
        {daysLeft === 0 ? "오늘 마감" : `${daysLeft}일 남음`}
      </span>
    </>
  );
}

/**
 * 예정된 활동 한 줄. 언제까지 신청하는지, 무슨 활동인지, 언제 어디서 하는지 순서로 읽힌다.
 * 노션에서 비워 둔 칸은 여백까지 함께 사라지고, 포스터가 없으면 로고로 채운다.
 */
export default function ActivityCard({ activity }: { activity: ActivityListItem }) {
  const today = todayKstDateString();
  const place = [formatActivityDays(activity), activity.location].filter(Boolean).join(" · ");

  return (
    <article className="flex gap-4 py-6 md:gap-6 lg:gap-8 lg:py-8">
      {/* 모바일에서는 오른쪽 내용만큼 늘어나, 사진과 신청하기 버튼의 아래쪽이 맞는다. */}
      <ActivityPoster
        imageUrl={activity.imageUrl}
        className="w-28 self-stretch rounded-lg md:w-30 md:self-start lg:w-40 lg:rounded-[0.625rem]"
      />

      <div className="flex min-w-0 flex-1 flex-col items-start justify-between gap-4 md:flex-row md:items-center md:justify-between md:gap-8">
        <div className="min-w-0">
          <p className="text-body2 text-gray-700 lg:text-body1">
            <ApplyStatusText activity={activity} today={today} />
          </p>
          <h3 className="mt-1 line-clamp-2 break-keep font-bold text-heading3 text-primary-950 lg:mt-1.5 lg:text-heading2">
            {activity.title || "이름을 정하고 있는 활동"}
          </h3>
          {activity.description ? (
            <p className="mt-2 line-clamp-2 hidden text-body1 text-gray-700 md:[display:-webkit-box]">
              {activity.description}
            </p>
          ) : null}
          {place ? (
            <p
              className={`mt-2 text-body2 text-text-secondary lg:text-body1 ${activity.description ? "md:mt-4" : ""}`}
            >
              {place}
            </p>
          ) : null}
        </div>

        {getApplyStatus(activity, today) === "open" ? (
          <Link
            to={applyFormPath(activity.slug)}
            state={{ activity }}
            aria-label={`${activity.title} 신청하기`}
            className="inline-flex h-11 shrink-0 items-center rounded-full bg-primary-600 px-6 font-medium text-body1 text-white transition-colors hover:bg-primary-700"
          >
            신청하기
          </Link>
        ) : null}
      </div>
    </article>
  );
}
