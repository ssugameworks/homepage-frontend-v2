import { groupByRole, useCurrentRoster, usePastRosters } from "@/entities/executive";
import { PastRosters } from "./PastRosters";
import { ProductTeamSection } from "./ProductTeamSection";
import { TeamCard } from "./TeamCard";

/** 지금 누가 이끄는지 → 함께하는 팀 → 그동안 이끌어 온 사람들 순서로 읽힌다. */
export default function MembersPage() {
  const { currentRoster } = useCurrentRoster();
  const { pastRosters } = usePastRosters();

  return (
    <div className="mx-auto flex w-full max-w-268 flex-col gap-20 px-6 pt-10 pb-20 lg:gap-32 lg:pt-20 lg:pb-32">
      <section>
        <h1 className="font-bold text-3xl text-primary-950 leading-tight tracking-dense lg:text-5xl lg:leading-tight">
          게임웍스 임원진
        </h1>
        {currentRoster ? (
          <>
            <p className="mt-2 text-body1 text-gray-700 lg:mt-3 lg:text-subheading">
              {currentRoster.year}년 게임웍스를 이끄는 {currentRoster.executives.length}명이에요
            </p>
            <TeamCard
              tone="dark"
              groups={groupByRole(currentRoster.executives).map(({ role, members }) => ({
                role,
                names: members.map(({ name }) => name),
              }))}
            />
          </>
        ) : null}
      </section>

      <ProductTeamSection />

      {pastRosters.length > 0 ? <PastRosters rosters={pastRosters} /> : null}
    </div>
  );
}
