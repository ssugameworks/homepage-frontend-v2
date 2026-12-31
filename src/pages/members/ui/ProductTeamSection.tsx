import { TeamCard } from "./TeamCard";

const TEAM = [
  { role: "기획", names: ["홍준우"] },
  { role: "디자인", names: ["박민지", "유은정", "이가은"] },
  { role: "프론트엔드", names: ["김소현", "박다희", "이승빈", "이정혁"] },
];

/** 임원진과 따로 움직이는 팀이라, 짝이 되는 밝은 카드로 나눠 소개한다. */
export function ProductTeamSection() {
  return (
    <section>
      <h2 className="font-bold text-heading2 text-primary-950 tracking-dense lg:text-heading1">
        Product Team
      </h2>
      <p className="mt-2 text-pretty break-keep text-body1 text-gray-700 leading-relaxed lg:mt-3 lg:text-subheading">
        이 홈페이지를 만든 팀이에요.
        <br />
        소모임에서 불편했던 점을 직접 풀어 봤어요.
      </p>
      <TeamCard tone="light" groups={TEAM} />
    </section>
  );
}
