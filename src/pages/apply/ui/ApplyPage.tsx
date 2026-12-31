import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { ChevronLeft } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useOutletContext, useParams } from "react-router-dom";
import { type ActivityListItem, formatPeriodText, toActivitySummary } from "@/entities/activity";
import {
  ApplyConsentNotice,
  fetchFormSchema,
  type NotionActivityInfo,
  NotionFormRenderer,
  type NotionFormSchema,
} from "@/features/apply-form";
import { ApiError, describeError } from "@/shared/api";
import { ROUTES } from "@/shared/config";
import { todayKstDateString } from "@/shared/lib";
import { Button, FormNotice, type FormNoticeProps, StatusMessage } from "@/shared/ui";
import { formColumnClass } from "@/shared/ui/form-wizard";
import { formatTimeLeft, getDeadline } from "../lib/deadline";
import { DeadlineBubble } from "./DeadlineBubble";

dayjs.extend(customParseFormat);

/** 브라우저 로컬 타임존과 무관하게 KST 기준으로 신청기간을 판정한다. */
function getPeriodStatus(applyPeriod: string, now = dayjs(todayKstDateString())) {
  const [startRaw, endRaw] = applyPeriod.split("~").map((part) => part?.trim());

  const start = startRaw ? dayjs(startRaw, "YYYY.MM.DD") : null;
  if (start?.isValid() && now.isBefore(start.startOf("day"))) return "before";

  const end = endRaw ? dayjs(endRaw, "YYYY.MM.DD") : null;
  if (end?.isValid() && now.isAfter(end.endOf("day"))) return "closed";

  return "open";
}

/** 라우터 state는 조작될 수 있으므로, 카드 렌더링에 필요한 필드가 모두 있을 때만 사용한다. */
function readPreloadedActivity(state: unknown): ActivityListItem | undefined {
  if (typeof state !== "object" || state === null) return undefined;
  const activity = (state as Record<string, unknown>).activity;
  if (typeof activity !== "object" || activity === null) return undefined;
  const candidate = activity as Record<string, unknown>;
  const required = [
    "title",
    "applyStartDate",
    "applyEndDate",
    "activityStartDate",
    "activityEndDate",
    "location",
    "description",
  ] as const;
  return required.every((key) => typeof candidate[key] === "string")
    ? (activity as ActivityListItem)
    : undefined;
}

function BackToActivitiesLink() {
  return (
    <Link
      to={ROUTES.ACTIVITIES}
      className="-ml-1 inline-flex h-11 items-center gap-1 self-start text-body1 text-gray-700 transition-colors hover:text-primary-950"
    >
      <ChevronLeft aria-hidden className="size-5" />
      활동 목록
    </Link>
  );
}

/** 데스크톱에서 포스터와 활동 정보를 나란히 둔다. 모바일은 기본 본문 열과 같다. */
const splitColumnClass = `${formColumnClass} lg:max-w-268`;
const splitGridClass =
  "flex flex-1 flex-col lg:mt-6 lg:grid lg:flex-none lg:grid-cols-2 lg:items-start lg:gap-16";

function ActivityIntro({
  title,
  activity,
  schema,
  failure,
  onRetry,
  onStart,
}: {
  title: string;
  activity: NotionActivityInfo;
  /** 다음 단계인 신청 폼에 필요한 정보. 불러오는 중이면 null. */
  schema: NotionFormSchema | null;
  /** 신청 폼을 불러오지 못했을 때의 안내. */
  failure: FormNoticeProps | null;
  onRetry: () => void;
  onStart: () => void;
}) {
  const status = getPeriodStatus(activity.applyPeriod);
  const deadline = getDeadline(activity.applyPeriod);
  /** 마감 말풍선이 뜰 자리를 미리 비워 둔다. */
  const closingSoon = deadline !== null && formatTimeLeft(deadline, Date.now()) !== null;
  // 페이지를 켜 둔 채 마감되면 다시 그려서 버튼을 바로 닫는다.
  const [, setExpired] = useState(false);
  const handleExpire = useCallback(() => setExpired(true), []);
  const fieldsReady = schema !== null;
  // 노션이 준 이미지 주소는 약 1시간 뒤에 만료된다. 깨진 그림 대신 자리를 없애고 한 열로 보여 준다.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const posterSrc = activity.imageUrl === failedSrc ? undefined : activity.imageUrl;
  const facts = [
    ["신청 기간", formatPeriodText(activity.applyPeriod)],
    ["활동 날짜", formatPeriodText(activity.activityPeriod)],
    ["장소", activity.location],
  ].filter(([, value]) => value);

  return (
    <div className={posterSrc ? splitColumnClass : formColumnClass}>
      <BackToActivitiesLink />
      <div className={posterSrc ? splitGridClass : "flex flex-1 flex-col lg:mt-6 lg:flex-none"}>
        {/* 글자까지 읽을 수 있도록 자르지 않고 원래 비율로 보여 준다. 모바일에서는 활동 정보 아래에 온다. */}
        {posterSrc ? (
          <img
            src={posterSrc}
            alt={`${title} 포스터`}
            onError={() => setFailedSrc(posterSrc)}
            className="order-1 mt-6 h-auto w-full rounded-2xl bg-gray-100 lg:sticky lg:top-24 lg:order-none lg:mt-0"
          />
        ) : null}

        <div className="contents lg:block">
          <div>
            <h1 className="mt-4 text-pretty font-bold text-3xl text-primary-950 leading-tight tracking-dense lg:mt-0 lg:text-5xl lg:leading-tight">
              {title}
            </h1>
            {activity.description ? (
              <p className="mt-4 whitespace-pre-line text-pretty text-gray-700 text-subheading leading-relaxed">
                {activity.description}
              </p>
            ) : null}

            <dl className="mt-6 divide-y divide-gray-200">
              {facts.map(([label, value]) => (
                <div key={label} className="flex gap-4 py-4 text-body1">
                  <dt className="w-20 shrink-0 text-gray-700">{label}</dt>
                  <dd className="min-w-0 break-keep font-medium text-primary-950">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* 포스터가 길어도 신청하기 버튼이 늘 화면 아래에 보이게 한다. 위쪽 여백에서만 흐려져 글자 뒤로 비치지 않는다. */}
          <div
            className={`sticky bottom-0 order-2 -mb-6 mt-auto bg-[linear-gradient(to_top,var(--color-surface-white)_calc(100%-var(--space-above)),transparent_calc(100%-var(--space-above)+2.5rem))] pt-(--space-above) pb-6 lg:mt-0 lg:mb-0 ${closingSoon ? "[--space-above:5rem]" : "[--space-above:2.5rem]"}`}
          >
            {status === "open" && deadline !== null ? (
              <DeadlineBubble deadline={deadline} onExpire={handleExpire} />
            ) : null}
            {failure && status === "open" ? (
              <>
                <FormNotice {...failure} />
                <Button size="lg" fullWidth onClick={onRetry}>
                  다시 불러오기
                </Button>
              </>
            ) : (
              <>
                {status === "open" ? <ApplyConsentNotice schema={schema} /> : null}
                <Button
                  size="lg"
                  fullWidth
                  disabled={status !== "open" || !fieldsReady}
                  onClick={() => {
                    if (getPeriodStatus(activity.applyPeriod) !== "open") return;
                    onStart();
                  }}
                >
                  {status === "before"
                    ? "아직 신청 전이에요"
                    : status === "closed"
                      ? "신청이 끝났어요"
                      : fieldsReady
                        ? "신청하기"
                        : "불러오는 중…"}
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** ActivityIntro와 같은 자리에 놓아, 불러온 뒤에도 내용이 움직이지 않게 한다. */
function ActivityIntroSkeleton() {
  return (
    <div className={splitColumnClass} role="status" aria-label="활동 정보를 불러오고 있어요">
      <BackToActivitiesLink />
      <div className={`${splitGridClass} animate-pulse motion-reduce:animate-none`}>
        <div className="hidden aspect-2/3 rounded-2xl bg-gray-200 lg:block" />
        <div>
          <div className="mt-4 h-10 w-3/5 rounded-lg bg-gray-200 lg:mt-0 lg:h-15" />
          <div className="mt-4 h-7 w-full rounded-md bg-gray-200" />
          <div className="mt-6 divide-y divide-gray-200">
            {["w-52", "w-36", "w-28"].map((width) => (
              <div key={width} className="flex h-14 items-center gap-4">
                <div className="h-4 w-14 rounded bg-gray-200" />
                <div className={`ml-6 h-4 rounded bg-gray-200 ${width}`} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** 신청서를 쓰는 중인지. 레이아웃이 메뉴와 푸터를 감출 때도 쓴다. */
export type ApplyOutletContext = {
  isApplying: boolean;
  setIsApplying: (isApplying: boolean) => void;
};

export default function ApplyPage() {
  const { isApplying, setIsApplying } = useOutletContext<ApplyOutletContext>();
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  // ActivitiesPage 목록 카드에서 이미 불러온 데이터가 있으면 넘겨받아, 폼 필드가
  // 도착하기 전에도 활동 소개 카드를 API 호출 없이 바로 보여준다.
  const preloadedActivity = readPreloadedActivity(location.state);

  const [schema, setSchema] = useState<NotionFormSchema | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [retryKey, setRetryKey] = useState(0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: retryKey는 "다시 시도"로 재요청하기 위한 값이다.
  useEffect(() => {
    if (!slug) return;

    let cancelled = false;
    setSchema(null);
    setError(null);
    setIsApplying(false);

    fetchFormSchema(slug)
      .then((result) => {
        if (!cancelled) setSchema(result);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, retryKey, setIsApplying]);

  const title = schema?.title ?? preloadedActivity?.title;
  const preloadedInfo = preloadedActivity && toActivitySummary(preloadedActivity);
  const activityInfo = schema
    ? {
        ...schema.activity,
        imageUrl: schema.activity.imageUrl ?? preloadedInfo?.imageUrl,
      }
    : preloadedInfo;

  /** 소개와 신청서는 길이가 달라서, 바꿀 때마다 맨 위에서 시작한다. */
  const switchTo = (next: boolean) => {
    setIsApplying(next);
    window.scrollTo(0, 0);
  };

  const retry = () => setRetryKey((n) => n + 1);

  if (error instanceof ApiError && error.status === 404) {
    return (
      <StatusMessage
        layout="form"
        headingLevel="h1"
        title="이 활동을 찾을 수 없어요"
        description="활동이 내려갔거나 주소가 바뀌었을 수 있어요."
        action={{ label: "다른 활동 보기", to: ROUTES.ACTIVITIES }}
      />
    );
  }

  const failure = error ? describeError(error, "신청 폼을 불러오지 못했어요") : null;

  // 활동 정보를 이미 알고 있으면 화면을 바꾸지 않고, 아래 소개 카드 안에서 알린다.
  if (failure && !(title && activityInfo)) {
    return (
      <StatusMessage
        layout="form"
        headingLevel="h1"
        {...failure}
        action={{ label: "다시 불러오기", onClick: retry }}
        secondaryAction={{ label: "활동 목록으로", to: ROUTES.ACTIVITIES }}
      />
    );
  }

  if (isApplying) {
    // 폼 필드는 preloadedActivity에 없으므로, 진짜 신청 폼으로 넘어갈 때는 schema가 필요하다.
    return schema ? (
      <NotionFormRenderer schema={schema} onExit={() => switchTo(false)} />
    ) : (
      <ActivityIntroSkeleton />
    );
  }

  if (!title || !activityInfo) {
    return <ActivityIntroSkeleton />;
  }

  return (
    <ActivityIntro
      title={title}
      activity={activityInfo}
      schema={schema}
      failure={failure}
      onRetry={retry}
      onStart={() => switchTo(true)}
    />
  );
}
