import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { ChevronLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { type ActivityListItem, formatPeriodText, toActivitySummary } from "@/entities/activity";
import {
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

function ActivityIntro({
  title,
  activity,
  fieldsReady,
  failure,
  onRetry,
  onStart,
}: {
  title: string;
  activity: NotionActivityInfo;
  /** 다음 단계(실제 신청 폼)에 필요한 필드 스키마 로딩이 끝났으면 true. */
  fieldsReady: boolean;
  /** 신청 폼을 불러오지 못했을 때의 안내. */
  failure: FormNoticeProps | null;
  onRetry: () => void;
  onStart: () => void;
}) {
  const status = getPeriodStatus(activity.applyPeriod);
  const facts = [
    ["신청 기간", formatPeriodText(activity.applyPeriod)],
    ["활동 날짜", formatPeriodText(activity.activityPeriod)],
    ["장소", activity.location],
  ].filter(([, value]) => value);

  return (
    <div className={formColumnClass}>
      <BackToActivitiesLink />
      <h1 className="mt-4 text-pretty font-bold text-3xl text-primary-950 leading-tight tracking-dense lg:mt-6 lg:text-5xl lg:leading-tight">
        {title}
      </h1>
      <p className="mt-4 whitespace-pre-line text-pretty text-gray-700 text-subheading leading-relaxed">
        {activity.description}
      </p>

      <dl className="mt-10 divide-y divide-gray-200 border-gray-200 border-y">
        {facts.map(([label, value]) => (
          <div key={label} className="flex gap-4 py-4 text-body1">
            <dt className="w-20 shrink-0 text-gray-700">{label}</dt>
            <dd className="min-w-0 break-keep font-medium text-primary-950">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto pt-10 lg:mt-0">
        {failure && status === "open" ? (
          <>
            <FormNotice {...failure} />
            <Button size="lg" fullWidth onClick={onRetry}>
              다시 불러오기
            </Button>
          </>
        ) : (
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
        )}
      </div>
    </div>
  );
}

/** ActivityIntro와 같은 자리에 놓아, 불러온 뒤에도 내용이 움직이지 않게 한다. */
function ActivityIntroSkeleton() {
  return (
    <div className={formColumnClass} role="status" aria-label="활동 정보를 불러오고 있어요">
      <BackToActivitiesLink />
      <div className="animate-pulse motion-reduce:animate-none">
        <div className="mt-4 h-10 w-3/5 rounded-lg bg-gray-200 lg:mt-6 lg:h-15" />
        <div className="mt-4 h-7 w-full rounded-md bg-gray-200" />
        <div className="mt-10 divide-y divide-gray-200 border-gray-200 border-y">
          {["w-52", "w-36", "w-28"].map((width) => (
            <div key={width} className="flex h-14 items-center gap-4">
              <div className="h-4 w-14 rounded bg-gray-200" />
              <div className={`ml-6 h-4 rounded bg-gray-200 ${width}`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ApplyPage() {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  // ActivitiesPage 목록 카드에서 이미 불러온 데이터가 있으면 넘겨받아, 폼 필드가
  // 도착하기 전에도 활동 소개 카드를 API 호출 없이 바로 보여준다.
  const preloadedActivity = readPreloadedActivity(location.state);

  const [schema, setSchema] = useState<NotionFormSchema | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [started, setStarted] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: retryKey는 "다시 시도"로 재요청하기 위한 값이다.
  useEffect(() => {
    if (!slug) return;

    let cancelled = false;
    setSchema(null);
    setError(null);
    setStarted(false);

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
  }, [slug, retryKey]);

  const title = schema?.title ?? preloadedActivity?.title;
  const activityInfo =
    schema?.activity ?? (preloadedActivity && toActivitySummary(preloadedActivity));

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

  if (started) {
    // 폼 필드는 preloadedActivity에 없으므로, 진짜 신청 폼으로 넘어갈 때는 schema가 필요하다.
    return schema ? (
      <NotionFormRenderer schema={schema} onExit={() => setStarted(false)} />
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
      fieldsReady={schema !== null}
      failure={failure}
      onRetry={retry}
      onStart={() => setStarted(true)}
    />
  );
}
