import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { applyFormPath } from "@/shared/config";
import { nowKstString } from "@/shared/lib";
import { formatActivityDays, formatDay } from "../lib/period";
import { getApplyStatus, getDaysLeft } from "../lib/status";
import type { ActivityListItem } from "../model/types";
import ActivityPoster from "./ActivityPoster";

/** 마감이 이만큼 남았을 때부터 빨간색으로 알린다. */
const URGENT_DAYS = 3;

function ApplyStatusText({ activity, now }: { activity: ActivityListItem; now: string }) {
  if (!activity.applyEndDate && !activity.isClosed) return <>일정을 정하고 있어요</>;

  const status = getApplyStatus(activity, now);
  if (status === "before") return <>{formatDay(activity.applyStartDate)}부터</>;
  if (status === "closed") return <>마감됐어요</>;

  const daysLeft = getDaysLeft(activity, now);
  return (
    <>
      {formatDay(activity.applyEndDate)}까지 ·{" "}
      <span
        className={`whitespace-nowrap ${
          daysLeft <= URGENT_DAYS
            ? "font-bold text-[color-mix(in_srgb,var(--color-accent-red)_88%,black)]"
            : ""
        }`}
      >
        {daysLeft === 0 ? "오늘 마감" : `${daysLeft}일 남음`}
      </span>
    </>
  );
}

/** 날짜 두 줄이 헷갈리지 않게 무슨 날짜인지 앞에 붙인다. 줄이 바뀌어도 이름표 아래로 들어가지 않는다. */
function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex gap-2.5 lg:gap-3">
      <dt className="shrink-0 text-gray-700">{label}</dt>
      <dd className="min-w-0 break-keep text-primary-950">{children}</dd>
    </div>
  );
}

/**
 * 예정된 활동 한 줄. 무슨 활동인지, 언제까지 신청하는지, 언제 어디서 하는지 순서로 읽힌다.
 * 노션에서 비워 둔 칸은 여백까지 함께 사라지고, 포스터가 없으면 로고로 채운다.
 */
export default function ActivityCard({ activity }: { activity: ActivityListItem }) {
  const now = nowKstString();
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
          <h3 className="line-clamp-2 break-keep font-bold text-heading3 text-primary-950 lg:text-heading2">
            {activity.title || "이름을 정하고 있는 활동"}
          </h3>
          <dl className="mt-2 flex flex-col gap-1 text-body2 lg:text-body1">
            <Fact label="신청">
              <ApplyStatusText activity={activity} now={now} />
            </Fact>
            {place ? <Fact label="활동">{place}</Fact> : null}
          </dl>
          {activity.description ? (
            <p className="mt-4 line-clamp-2 hidden text-body1 text-gray-700 md:[display:-webkit-box]">
              {activity.description}
            </p>
          ) : null}
        </div>

        {getApplyStatus(activity, now) === "open" ? (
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
