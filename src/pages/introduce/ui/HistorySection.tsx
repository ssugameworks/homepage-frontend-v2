import { tv } from "tailwind-variants";

type Milestone = {
  year: string;
  title: string;
  description: string;
};

/** 최신순. 새 연혁은 맨 위에 더한다. 첫 항목만 크게 보이고 나머지는 같은 크기로 이어진다. */
const MILESTONES: Milestone[] = [
  {
    year: "2026",
    title: "더 많은 사람과 함께했어요",
    description:
      "디자인솔솔과 연합 아이디어톤 GLOW를 열고 2학기 멘토링도 같이 운영했어요. 현업 멘토를 만나는 커피챗도 마련했어요.",
  },
  {
    year: "2025",
    title: "아이디어가 창업까지 이어졌어요",
    description:
      "Flow: Startup Bridge를 시작해 아이디어가 투자 피칭까지 가는 경험을 처음 만들었어요. 봄에는 연합 아이디어톤 WAVE를 열었어요.",
  },
  {
    year: "2024",
    title: "경계를 넘어 더 크게 만들었어요",
    description:
      "디자인솔솔, 언타이틀과 함께 무박 2일 연합 해커톤 WISH를 열었어요. 61명이 모여 밤새 만들었어요.",
  },
  {
    year: "2023",
    title: "졸업한 선배들과 다시 만났어요",
    description: "졸업생을 초대해 홈커밍을 열었어요. 여름방학에는 그룹 스터디로 함께 공부했어요.",
  },
  {
    year: "2022",
    title: "만들고, 함께 떠났어요",
    description: "겨울에는 제3회 천하제일 창작대회를 열고, 여름에는 다 같이 MT를 떠났어요.",
  },
  {
    year: "2021",
    title: "직접 만들고, 직접 겨뤘어요",
    description:
      "제1회 천하제일 창작대회가 열렸어요. 미디어 아트부터 앱, 영상까지 만들었고, 여름에 두 번째 대회로 이어졌어요.",
  },
  {
    year: "2020",
    title: "떨어져 있어도 함께 놀았어요",
    description:
      "모이기 어려웠던 여름, 쑥 회원들과 함께하는 게임대회 ‘쑥&게떡 오락실’을 준비했어요.",
  },
  {
    year: "2017",
    title: "혼자보다 함께를 택했어요",
    description: "언타이틀과 손잡고 게언절 해커톤을 열었어요.",
  },
  {
    year: "2000",
    title: "시작은 2000년이었어요",
    description:
      "글로벌미디어학부가 신설되면서 게임을 사랑하는 학생들이 모여 게임웍스가 탄생했어요.",
  },
];

/**
 * 연도, 점, 내용이 한 줄에 놓이고 세로선이 점과 점을 잇는다.
 * 모바일은 선이 왼쪽 끝에 오고 연도가 내용 위로 올라간다.
 * 점과 선의 위치는 연도 글자의 가운데에 맞춘 값이라, 연도 크기를 바꾸면 함께 고쳐야 한다.
 */
const row = tv({
  slots: {
    item: "relative pb-14 pl-9 last:pb-0 lg:grid lg:grid-cols-[13rem_1fr] lg:pb-20 lg:pl-0",
    line: "-translate-x-1/2 -bottom-3.5 lg:-bottom-4.5 absolute left-2 w-0.5 lg:left-52",
    progress:
      "history-progress -bottom-3.5 lg:-bottom-4.5 -ml-px absolute left-2 w-0.5 bg-primary-600 lg:left-52",
    dot: "history-dot -translate-x-1/2 absolute left-2 rounded-full lg:left-52",
    year: "block whitespace-nowrap font-bold leading-none tracking-dense",
    body: "scroll-rise mt-3 lg:mt-0 lg:pl-12",
    title: "font-bold text-primary-950 leading-tight tracking-dense",
    description: "mt-2 max-w-xl text-pretty text-gray-700 leading-relaxed lg:mt-3",
  },
  variants: {
    latest: {
      true: {
        progress: "top-7.5 lg:top-9",
        line: "top-7.5 bg-linear-to-b from-primary-600 to-gray-300 lg:top-9",
        dot: "top-5.5 size-4 bg-primary-600 ring-6 ring-primary-600/15 lg:top-7",
        year: "text-6xl text-primary-600 lg:text-7xl",
        body: "mt-4 lg:pt-4",
        title: "text-2xl lg:text-3xl",
        description: "text-base lg:text-lg lg:leading-relaxed",
      },
      false: {
        progress: "top-3.5 lg:top-4.5",
        line: "top-3.5 bg-gray-300 lg:top-4.5",
        dot: "top-2 size-3 border-2 border-primary-600 bg-surface-white lg:top-3",
        year: "text-2xl text-primary-950 lg:text-4xl",
        body: "lg:pt-0.5",
        title: "text-xl lg:text-2xl",
        description: "text-base",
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
            const { item, line, progress, dot, year, body, title, description } = row({
              latest: index === 0,
            });
            return (
              <li key={`${milestone.year}-${milestone.title}`} className={item()}>
                {index < MILESTONES.length - 1 ? (
                  <>
                    <span aria-hidden className={line()} />
                    <span aria-hidden className={progress()} />
                  </>
                ) : null}
                <span aria-hidden className={dot()} />
                <time dateTime={milestone.year} className={year()}>
                  {milestone.year}
                </time>
                <div className={body()}>
                  <h3 className={title()}>{milestone.title}</h3>
                  <p className={description()}>{milestone.description}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
