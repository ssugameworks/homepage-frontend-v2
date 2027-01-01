import { groupByRole, useRosters } from "@/entities/executive";
import { describeError } from "@/shared/api";
import { StatusMessage } from "@/shared/ui";
import { PastRosters } from "./PastRosters";
import { ProductTeamSection } from "./ProductTeamSection";
import { TeamCard } from "./TeamCard";

/** 지금 누가 이끄는지 → 함께하는 팀 → 그동안 이끌어 온 사람들 순서로 읽힌다. */
export default function MembersPage() {
  const { data: rosters, error, refetch, isFetching } = useRosters();
  // 서버가 최근 연도부터 준다.
  const [currentRoster, ...pastRosters] = rosters ?? [];
  const isLoading = !rosters && !error;

  return (
    <div className="mx-auto flex w-full max-w-268 flex-col gap-20 px-6 pt-10 pb-20 lg:gap-32 lg:pt-20 lg:pb-32">
      <section>
        <h1 className="font-bold text-3xl text-primary-950 leading-tight tracking-dense lg:text-5xl lg:leading-tight">
          게임웍스 임원진
        </h1>
        {currentRoster || isLoading ? (
          <>
            <p className="mt-2 text-body1 text-gray-700 lg:mt-3 lg:text-subheading">
              {currentRoster ? (
                `${currentRoster.year}년 게임웍스를 이끄는 ${currentRoster.executives.length}명이에요`
              ) : (
                <span
                  role="status"
                  aria-label="임원진을 불러오는 중이에요"
                  className="skeleton-late"
                >
                  <span aria-hidden className="skeleton rounded-md text-transparent">
                    게임웍스를 이끄는 임원진이에요
                  </span>
                </span>
              )}
            </p>
            {/* 불러오는 동안에도 같은 카드를 두어, 배경은 그대로 있고 이름만 채워지게 한다. */}
            <TeamCard
              tone="dark"
              groups={
                currentRoster &&
                groupByRole(currentRoster.executives).map(({ role, members }) => ({
                  role,
                  names: members.map(({ name }) => name),
                }))
              }
            />
          </>
        ) : null}
        {!rosters && error ? (
          <StatusMessage
            {...describeError(error, "임원진을 불러오지 못했어요")}
            layout="section"
            action={{
              label: isFetching ? "불러오는 중…" : "다시 불러오기",
              disabled: isFetching,
              onClick: refetch,
            }}
          />
        ) : null}
      </section>

      <ProductTeamSection />

      {pastRosters.length > 0 ? <PastRosters rosters={pastRosters} /> : null}
    </div>
  );
}
