import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { IconArrowRight } from "@/shared/assets";
import { ROUTES } from "@/shared/config";
import {
  ACTIVITY_OVERLAYS,
  ActivityOverlay,
  type ActivityOverlayData,
  useActivityOverlayParam,
} from "./activity-overlay";
import { sectionColumnClass, sectionTitleClass } from "./section";

/** 주요 활동. 이름과 한 줄로 훑고, 궁금한 활동을 누르면 설명이 열린다. */
export function ActivitiesSection() {
  const { openId, open, close } = useActivityOverlayParam();
  const openOverlay = openId ? ACTIVITY_OVERLAYS[openId] : undefined;

  return (
    <section className="bg-surface-white py-20 lg:py-28" aria-label="주요 활동">
      <div className={sectionColumnClass}>
        <h2 className={sectionTitleClass}>한 해 동안 이런 활동을 함께해요</h2>

        <ul className="mt-10 grid md:grid-cols-2 md:gap-x-8 lg:mt-14 lg:grid-cols-3">
          {Object.values(ACTIVITY_OVERLAYS).map((activity) => (
            <ActivityItem key={activity.id} activity={activity} onOpen={() => open(activity.id)} />
          ))}
        </ul>

        <Link
          to={ROUTES.ACTIVITIES}
          className="mt-4 inline-flex min-h-11 items-center gap-2 font-medium text-primary-600 text-subheading underline-offset-4 hover:underline"
        >
          신청할 수 있는 활동 보기
          <IconArrowRight aria-hidden className="-rotate-90" />
        </Link>
      </div>

      <ActivityOverlay overlay={openOverlay} onClose={close} />
    </section>
  );
}

type ActivityItemProps = { activity: ActivityOverlayData; onOpen: () => void };

function ActivityItem({ activity, onOpen }: ActivityItemProps) {
  return (
    <li className="group relative flex items-start justify-between gap-4 border-gray-200 border-t py-6 lg:pt-7 lg:pb-12">
      <div>
        <h3 className="font-bold text-2xl text-primary-950 leading-snug tracking-dense transition-colors group-hover:text-primary-600">
          {/* 칸 어디를 눌러도 열린다. */}
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={onOpen}
            className="cursor-pointer text-left after:absolute after:inset-0"
          >
            {activity.title}
          </button>
        </h3>
        <p className="mt-2 text-body1 text-gray-700">{activity.headline}</p>
      </div>
      <Plus
        aria-hidden
        className="mt-1.5 size-6 shrink-0 text-gray-700 transition-colors group-hover:text-primary-600"
      />
    </li>
  );
}
