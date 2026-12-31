import { useMemo } from "react";
import { tv } from "tailwind-variants";
import {
  type ActivityListItem,
  ActivityPoster,
  formatActivityDays,
  groupByYear,
} from "@/entities/activity";

const marker = tv({
  base: "-left-[5px] absolute top-1.5 size-[9px] rounded-full ring-4 ring-surface-white",
  variants: { latest: { true: "bg-primary-600", false: "bg-gray-400" } },
});

/**
 * 지난 활동 타임라인. 세로선을 따라 최근 활동부터 이어지고, 데스크톱에서는 그해 활동을 보는 동안
 * 연도가 왼쪽에 머문다. 가장 최근 해만 파란색으로 짚는다.
 */
export function PastTimeline({ activities }: { activities: ActivityListItem[] }) {
  const years = useMemo(() => groupByYear(activities), [activities]);

  return (
    <ol className="flex flex-col">
      {years.map(({ year, items }, yearIndex) => {
        const latest = yearIndex === 0;
        return (
          <li key={year} className="group/year lg:grid lg:grid-cols-[12rem_1fr]">
            <h3
              className={`pb-6 font-bold text-heading2 leading-none tracking-dense lg:sticky lg:top-28 lg:self-start lg:pb-16 lg:text-6xl ${latest ? "text-primary-600" : "text-primary-950"}`}
            >
              <time dateTime={year}>{year}</time>
            </h3>

            {/* 다음 해와 선이 끊기지 않게, 해 사이 간격은 마지막 항목 아래 여백으로 준다. */}
            <ol className="ml-1 border-gray-200 border-l lg:ml-0">
              {items.map((activity) => (
                <li
                  key={activity.id}
                  className="relative flex items-start justify-between gap-6 pb-10 pl-6 last:pb-14 lg:pb-12 lg:pl-10 lg:last:pb-20 group-last/year:last:pb-0"
                >
                  <span aria-hidden className={marker({ latest })} />
                  <div className="min-w-0">
                    {activity.activityStartDate ? (
                      <p className="mb-1 text-body2 text-gray-700 lg:text-body1">
                        {formatActivityDays(activity)}
                      </p>
                    ) : null}
                    <h4 className="break-keep font-bold text-primary-950 text-subheading leading-snug lg:text-heading3">
                      {activity.title}
                    </h4>
                    {activity.location ? (
                      <p className="mt-1 text-body2 text-gray-700 lg:text-body1">
                        {activity.location}
                      </p>
                    ) : null}
                  </div>
                  {activity.imageUrl ? (
                    <ActivityPoster
                      imageUrl={activity.imageUrl}
                      className="w-16 rounded-md lg:w-20"
                    />
                  ) : null}
                </li>
              ))}
            </ol>
          </li>
        );
      })}
    </ol>
  );
}
