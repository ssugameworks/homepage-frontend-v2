import { Link } from "react-router-dom";
import { ActivityPoster } from "@/entities/activity";
import { IconArrowRight } from "@/shared/assets";
import { ROUTES } from "@/shared/config";
import { YEARLY_ACTIVITIES } from "./activities.data";
import { sectionColumnClass, sectionTitleClass } from "./section";

/** 주요 활동. 누르지 않아도 무엇을 하는지 카드에서 바로 읽힌다. */
export function ActivitiesSection() {
  return (
    <section className="bg-surface-white py-20 lg:py-28" aria-label="주요 활동">
      <div className={sectionColumnClass}>
        <h2 className={sectionTitleClass}>한 해 동안 이런 활동을 함께해요</h2>

        <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:mt-14 lg:gap-6">
          {YEARLY_ACTIVITIES.map(({ title, headline, points, poster }) => (
            <li
              key={title}
              className="flex items-start gap-5 rounded-3xl bg-gray-100 p-5 lg:gap-7 lg:p-7"
            >
              <ActivityPoster imageUrl={poster ?? ""} className="w-24 rounded-2xl lg:w-40" />
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-heading3 text-primary-950 lg:text-heading2">
                  {title}
                </h3>
                <p className="font-medium text-body1 text-primary-600">{headline}</p>
                <ul className="mt-3 flex flex-col gap-1.5 text-body2 text-gray-700 lg:mt-4">
                  {points.map((point) => (
                    <li key={point} className="text-pretty">
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>

        <Link
          to={ROUTES.ACTIVITIES}
          className="mt-6 inline-flex min-h-11 items-center gap-2 font-medium text-primary-600 text-subheading underline-offset-4 hover:underline lg:mt-8"
        >
          신청할 수 있는 활동 보기
          <IconArrowRight aria-hidden className="-rotate-90" />
        </Link>
      </div>
    </section>
  );
}
