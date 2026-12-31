import NumberFlow from "@number-flow/react";
import { type ReactNode, useState } from "react";
import { tv } from "tailwind-variants";
import {
  ActivityCard,
  getApplyStatus,
  isPastActivity,
  sortUpcoming,
  useActivities,
} from "@/entities/activity";
import { describeError } from "@/shared/api";
import Logo3D from "@/shared/assets/icons/logo-mark-3d.webp";
import { todayKstDateString } from "@/shared/lib";
import { StatusMessage } from "@/shared/ui";
import { ActivityListSkeleton } from "./ActivityListSkeleton";
import { DevPreviewFab, type DevPreviewMode } from "./DevPreviewFab";
import { DUMMY_ACTIVITIES } from "./devDummyActivities";
import { PastTimeline } from "./PastTimeline";

type Filter = "upcoming" | "past";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "upcoming", label: "예정된" },
  { id: "past", label: "지난" },
];

const tab = tv({
  base: "flex h-11 cursor-pointer items-center transition-colors",
  variants: {
    active: {
      true: "font-bold text-primary-950",
      false: "font-medium text-text-tertiary hover:text-primary-950",
    },
  },
});

/** 목록이 비었을 때 목록 자리를 채운다. */
function EmptyPanel({ message, children }: { message: string; children?: ReactNode }) {
  return (
    <div className="mt-6 flex flex-col items-start justify-between gap-6 rounded-3xl bg-gray-100 p-6 md:flex-row md:items-center md:p-10 lg:mt-8">
      <p className="text-balance break-keep font-medium text-primary-950 text-subheading leading-relaxed lg:text-heading3">
        {message}
      </p>
      {children}
    </div>
  );
}

export default function ActivitiesPage() {
  const { data, error, refetch, isFetching } = useActivities();
  const [filter, setFilter] = useState<Filter>("upcoming");
  // 개발 중 DevPreviewFab으로만 켜지는 오버라이드. null이면 실제 API 상태를 그대로 보여준다.
  const [devPreview, setDevPreview] = useState<DevPreviewMode | null>(null);
  const today = todayKstDateString();

  const activities =
    devPreview === "data" ? DUMMY_ACTIVITIES : devPreview === "skeleton" ? undefined : data;
  const failed = !devPreview && !activities && error;

  const past = activities?.filter((activity) => isPastActivity(activity, today)) ?? [];
  const upcoming = sortUpcoming(
    activities?.filter((activity) => !isPastActivity(activity, today)) ?? [],
    today
  );
  const openCount = upcoming.filter((item) => getApplyStatus(item, today) === "open").length;

  const renderList = () => {
    if (failed) {
      return (
        <StatusMessage
          {...describeError(error, "활동 목록을 불러오지 못했어요")}
          layout="section"
          action={{
            label: isFetching ? "불러오는 중…" : "다시 불러오기",
            disabled: isFetching,
            onClick: refetch,
          }}
        />
      );
    }
    if (!activities) return <ActivityListSkeleton />;

    if (filter === "past") {
      return past.length > 0 ? (
        <div className="pt-6 lg:pt-10">
          <PastTimeline activities={past} />
        </div>
      ) : (
        <EmptyPanel message="아직 지난 활동이 없어요" />
      );
    }

    return upcoming.length > 0 ? (
      <ul className="divide-y divide-gray-200">
        {upcoming.map((activity) => (
          <li key={activity.id}>
            <ActivityCard activity={activity} />
          </li>
        ))}
      </ul>
    ) : (
      <EmptyPanel message="새 활동이 열리면 여기에서 신청할 수 있어요">
        {past.length > 0 ? (
          <button
            type="button"
            onClick={() => setFilter("past")}
            className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white px-6 font-medium text-body1 text-primary-950 transition-colors hover:text-primary-600"
          >
            지난 활동 보기
          </button>
        ) : null}
      </EmptyPanel>
    );
  };

  const renderTitle = () => {
    if (filter === "past") return "지난 활동";
    if (activities && openCount === 0) return "모집 중인 활동이 없어요";
    return (
      <>
        모집 중인 활동
        {activities ? (
          <span className="ml-2 text-primary-600">
            {/* 숫자가 구르는 동안 쓰는 위아래 여백이 제목 줄을 높이지 않게 상쇄한다. */}
            <NumberFlow value={openCount} suffix="개" className="-my-[0.25em]" />
          </span>
        ) : null}
      </>
    );
  };

  return (
    <div className="min-h-screen bg-surface-white text-text-primary tracking-dense">
      {/* 헤더가 이 위에 겹치므로, 위쪽 여백에 헤더 높이가 들어 있다. */}
      <section className="overflow-hidden bg-linear-to-r from-gray-100 to-primary-200">
        <div className="relative mx-auto w-full max-w-268 px-6 pt-28 pb-12 md:pt-36 md:pb-20">
          <h1 className="relative z-10 font-bold text-heading2 text-primary-950 leading-tight sm:text-3xl md:text-heading1 lg:text-hero">
            함께 몰입하고 성장할 순간들이
            <br />
            기다리고 있어요
          </h1>
          {/* 위아래가 잘린 이미지라서, 배너 높이에 꽉 채워 잘린 면이 보이지 않게 한다. */}
          <img
            src={Logo3D}
            alt=""
            aria-hidden
            className="-right-3.5 pointer-events-none absolute inset-y-0 hidden h-full w-auto max-w-none select-none md:block"
          />
        </div>
      </section>

      <section className="mx-auto w-full max-w-268 px-6 pt-12 pb-20 lg:pt-20 lg:pb-28">
        <h2 className="font-bold text-heading2 text-primary-950 lg:text-heading1">
          {renderTitle()}
        </h2>

        <fieldset className="mt-3 flex gap-6 text-subheading lg:mt-4">
          <legend className="sr-only">활동 시기</legend>
          {FILTERS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className={tab({ active: filter === id })}
            >
              {label}
            </button>
          ))}
        </fieldset>

        {renderList()}
      </section>

      <DevPreviewFab
        mode={devPreview}
        onToggle={() =>
          setDevPreview((prev) => {
            if (prev === "skeleton") return "data";
            if (prev === "data") return null;
            return "skeleton";
          })
        }
      />
    </div>
  );
}
