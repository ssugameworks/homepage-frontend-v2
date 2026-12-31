const TEAM = [
  { part: "기획", members: ["홍준우"] },
  { part: "디자인", members: ["박민지", "유은정", "이가은"] },
  { part: "프론트엔드", members: ["김소현", "박다희", "이승빈", "이정혁"] },
];

/** 임원진과 따로 움직이는 팀이라 카드에 섞지 않고 한 구간으로 소개한다. */
export function ProductTeamSection() {
  return (
    <section className="grid gap-6 lg:grid-cols-2 lg:gap-16">
      <div>
        <h2 className="font-bold text-heading2 text-primary-950 tracking-dense lg:text-heading1">
          Product Team
        </h2>
        <p className="mt-2 max-w-md text-pretty break-keep text-body1 text-gray-700 leading-relaxed lg:mt-3 lg:text-subheading">
          이 홈페이지를 만들고 운영하는 팀이에요.
          <br />
          소모임에서 불편했던 점을 찾아 직접 만들어 해결해요.
        </p>
      </div>
      <dl className="divide-y divide-gray-200">
        {TEAM.map(({ part, members }) => (
          <div key={part} className="flex gap-4 py-4 text-body1 lg:text-subheading">
            <dt className="w-24 shrink-0 text-gray-700">{part}</dt>
            <dd className="font-medium text-primary-950">{members.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
