import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useParams } from "react-router-dom";
import { ActivityCard } from "@/entities/activity";
import type { FieldKind, NotionFieldSpec } from "@/features/apply-form";
import { ApiError, describeError } from "@/shared/api";
import { ROUTES } from "@/shared/config";
import { StatusMessage } from "@/shared/ui";
import { type ActivityPreview, fetchActivityPreview } from "../api/previewApi";

const KIND_LABEL: Record<FieldKind, string> = {
  short_text: "짧은 글",
  long_text: "긴 글",
  single_choice: "하나 선택",
  multi_choice: "여러 개 선택",
  url: "링크",
  phone: "전화번호",
  email: "이메일",
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-14 lg:mt-20">
      <h2 className="font-bold text-heading3 text-primary-950 lg:text-heading2">{title}</h2>
      {children}
    </section>
  );
}

function ProblemList({ problems }: { problems: ActivityPreview["problems"] }) {
  const groups = [
    { title: "꼭 고쳐야 해요", items: problems.filter((item) => item.level === "error") },
    { title: "확인해 주세요", items: problems.filter((item) => item.level === "warning") },
  ].filter((group) => group.items.length > 0);

  return (
    <div className="mt-8 flex flex-col gap-6 rounded-3xl bg-gray-100 p-6 md:p-8">
      {groups.length === 0 ? (
        <p className="font-medium text-body1 text-primary-950">고칠 곳이 없어요</p>
      ) : (
        groups.map((group) => (
          <div key={group.title}>
            <h2 className="font-bold text-body1 text-primary-950">{group.title}</h2>
            <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 text-body1 text-gray-700">
              {group.items.map((item) => (
                <li key={item.message} className="break-keep">
                  {item.message}
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </div>
  );
}

function describeField(field: NotionFieldSpec) {
  const isLongText = field.kind === "long_text";
  const length = [
    isLongText && field.minLength ? `${field.minLength}자 이상` : "",
    isLongText && field.maxLength ? `${field.maxLength}자 이하` : "",
  ]
    .filter(Boolean)
    .join(" ");
  return [KIND_LABEL[field.kind], field.required ? "필수" : "선택", length]
    .filter(Boolean)
    .join(" · ");
}

function QuestionList({ fields }: { fields: NotionFieldSpec[] }) {
  if (fields.length === 0) {
    return <p className="mt-4 text-body1 text-gray-700">추가 질문 없이 학번만 받아요</p>;
  }
  return (
    <ol className="mt-4 divide-y divide-gray-200 border-gray-200 border-y">
      {fields.map((field) => (
        <li key={field.id} className="py-5">
          <p className="text-body2 text-gray-700">{describeField(field)}</p>
          <p className="mt-1 break-keep font-medium text-primary-950 text-subheading">
            {field.label || "라벨 없음"}
          </p>
          {field.hint ? <p className="mt-1 text-body1 text-gray-700">{field.hint}</p> : null}
          {field.options?.length ? (
            <p className="mt-2 text-body1 text-gray-700">{field.options.join(", ")}</p>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

/** 운영진이 노션에 적은 활동을 공개하기 전에 확인하는 화면. 신청은 받지 않는다. */
export default function ActivityPreviewPage() {
  const { id = "" } = useParams<{ id: string }>();
  const { data, error, refetch, isFetching } = useQuery({
    queryKey: ["activity-preview", id],
    queryFn: () => fetchActivityPreview(id),
    staleTime: 0,
  });

  if (!data) {
    if (!error) {
      return (
        <p role="status" className="mx-auto w-full max-w-268 px-6 py-20 text-body1 text-gray-700">
          미리보기를 불러오고 있어요
        </p>
      );
    }
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <StatusMessage
        headingLevel="h1"
        {...(notFound
          ? {
              title: "이 활동을 찾을 수 없어요",
              description: "노션 활동 DB에 있는 페이지의 주소인지 확인해 주세요.",
            }
          : describeError(error, "미리보기를 불러오지 못했어요"))}
        action={
          notFound
            ? { label: "활동 목록으로", to: ROUTES.ACTIVITIES }
            : {
                label: isFetching ? "불러오는 중…" : "다시 불러오기",
                disabled: isFetching,
                onClick: () => refetch(),
              }
        }
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-268 px-6 pt-8 pb-20 tracking-dense lg:pt-14 lg:pb-28">
      <p className="text-body1 text-gray-700">
        {data.isDraft ? "초안이라 아직 사이트에 보이지 않아요" : "사이트에 공개된 활동이에요"}
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-bold text-heading1 text-primary-950 lg:text-5xl">활동 미리보기</h1>
        <button
          type="button"
          disabled={isFetching}
          onClick={() => refetch()}
          className="inline-flex h-11 cursor-pointer items-center rounded-full bg-gray-100 px-6 font-medium text-body1 text-primary-950 transition-colors hover:text-primary-600 disabled:cursor-default disabled:opacity-60"
        >
          {isFetching ? "불러오는 중…" : "새로 불러오기"}
        </button>
      </div>

      <ProblemList problems={data.problems} />

      <Section title="목록에서 이렇게 보여요">
        {/* 초안은 신청 화면이 없으므로 카드 안의 링크를 누를 수 없게 한다. */}
        <div inert>
          <ActivityCard activity={data.activity} />
        </div>
      </Section>

      <Section title="신청할 때 이렇게 물어봐요">
        <QuestionList fields={data.fields} />
      </Section>
    </div>
  );
}
