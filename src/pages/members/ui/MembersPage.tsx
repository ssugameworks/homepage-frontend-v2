import { tv } from "tailwind-variants";
import { ExecutiveCard, groupByRole, useCurrentRoster, usePastRosters } from "@/entities/executive";
import { PastRosters } from "./PastRosters";
import { ProductTeamSection } from "./ProductTeamSection";

// 큰 회장 카드 옆과 아래가 비지 않도록 인원에 맞춰 열 수를 고른다.
const grid = tv({
  base: "mt-8 grid grid-cols-2 gap-3 lg:mt-12 lg:gap-5",
  variants: { columns: { 3: "lg:grid-cols-3", 4: "lg:grid-cols-4" } },
});

const cell = tv({
  variants: {
    featured: { true: "col-span-2 lg:row-span-2" },
    wide: { true: "col-span-2 lg:col-span-1" },
  },
});

/** 지금 누가 이끄는지 → 함께하는 팀 → 그동안 이끌어 온 사람들 순서로 읽힌다. */
export default function MembersPage() {
  const { currentRoster } = useCurrentRoster();
  const { pastRosters } = usePastRosters();
  const groups = groupByRole(currentRoster?.executives ?? []);
  const executives = groups.flatMap(({ members }) => members);
  // 회장이 한 명일 때만 크게 보여 준다. 공동 회장이면 모두 같은 크기로 둔다.
  const soleLeader = groups[0]?.members.length === 1 ? groups[0].members[0] : undefined;
  const restCount = executives.length - (soleLeader ? 1 : 0);

  return (
    <div className="mx-auto flex w-full max-w-268 flex-col gap-20 px-6 pt-10 pb-20 lg:gap-32 lg:pt-20 lg:pb-32">
      <section>
        <h1 className="font-bold text-3xl text-primary-950 leading-tight tracking-dense lg:text-5xl lg:leading-tight">
          게임웍스 임원진
        </h1>
        {currentRoster ? (
          <p className="mt-2 text-body1 text-gray-700 lg:mt-3 lg:text-subheading">
            {currentRoster.year}년 게임웍스를 이끄는 {executives.length}명이에요
          </p>
        ) : null}
        <ul className={grid({ columns: soleLeader && restCount % 4 !== 0 ? 3 : 4 })}>
          {executives.map((executive, index) => {
            const featured = executive === soleLeader;
            // 모바일 2열에서 마지막 한 명이 혼자 남으면 줄을 채운다.
            const wide = !featured && restCount % 2 === 1 && index === executives.length - 1;
            return (
              <li key={executive.id} className={cell({ featured, wide })}>
                <ExecutiveCard executive={executive} featured={featured} wide={wide} />
              </li>
            );
          })}
        </ul>
      </section>

      <ProductTeamSection />

      {pastRosters.length > 0 ? <PastRosters rosters={pastRosters} /> : null}
    </div>
  );
}
