import { tv } from "tailwind-variants";

type Milestone = {
  year: string;
  title: string;
  description: string;
};

/** 최신순. 새 연혁은 맨 위에 더한다. 첫 항목만 크게 보이고 나머지는 같은 크기의 줄로 쌓인다. */
const MILESTONES: Milestone[] = [
  {
    year: "2025",
    title: "아이디어가 창업까지 이어졌어요",
    description:
      "Flow: Startup Bridge를 시작했어요. 아이디어가 투자 피칭까지 가는 경험을 처음 만들었어요.",
  },
  {
    year: "2024",
    title: "경계를 넘어 더 크게 만들었어요",
    description: "디자인솔솔, 언타이틀과 함께 연합 해커톤 WISH를 열었어요.",
  },
  {
    year: "2020",
    title: "직접 만들고, 직접 겨뤘어요",
    description: "제1회 천하제일 창작대회가 열렸어요. 각자 지식을 바탕으로 가치를 창출했어요.",
  },
  {
    year: "2017",
    title: "혼자보다 함께를 택했어요",
    description: "언타이틀과 손잡고 게임절 해커톤을 열었어요.",
  },
  {
    year: "2000",
    title: "시작은 2000년이었어요",
    description:
      "글로벌미디어학부가 신설되면서 게임을 사랑하는 학생들이 모여 게임웍스가 탄생했어요.",
  },
];

const row = tv({
  slots: {
    item: "grid gap-x-10 gap-y-2 lg:grid-cols-[12rem_1fr_1fr] lg:items-baseline",
    year: "whitespace-nowrap font-bold leading-none tracking-dense",
    title: "font-bold text-primary-950 tracking-dense",
    description: "text-pretty text-gray-700",
  },
  variants: {
    latest: {
      true: {
        item: "pb-12 lg:pb-16",
        year: "mb-3 text-6xl text-primary-600 lg:mb-0 lg:text-7xl",
        title: "text-2xl leading-tight lg:text-3xl",
        description: "text-base leading-relaxed lg:text-lg lg:leading-relaxed",
      },
      false: {
        item: "border-gray-200 border-t py-7 lg:py-8",
        year: "text-xl text-primary-950 lg:text-2xl",
        title: "text-lg leading-snug lg:text-xl",
        description: "text-base leading-relaxed",
      },
    },
  },
});

export function HistorySection() {
  return (
    <section className="pb-14 lg:pb-28" aria-label="게임웍스가 걸어온 역사">
      <div className="mx-auto flex w-full max-w-268 flex-col gap-10 px-6 lg:gap-16">
        <h2 className="font-bold text-3xl text-primary-950 leading-tight tracking-dense lg:text-heading1">
          멈춤 없이 나아간 <span className="inline-block">게임웍스의 시간들</span>
        </h2>

        <ol reversed className="flex flex-col">
          {MILESTONES.map((milestone, index) => {
            const { item, year, title, description } = row({ latest: index === 0 });
            return (
              <li key={`${milestone.year}-${milestone.title}`} className={item()}>
                <time dateTime={milestone.year} className={year()}>
                  {milestone.year}
                </time>
                <h3 className={title()}>{milestone.title}</h3>
                <p className={description()}>{milestone.description}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
