import { groupBy } from "es-toolkit";
import type { ActivityPreview } from "../api/previewApi";

type Problem = ActivityPreview["problems"][number];
type Level = Problem["level"];

const LEVEL_LABEL: Record<Level, string> = { error: "꼭 고쳐야 해요", warning: "확인해 주세요" };

/** 토스트의 느낌표 아이콘과 같은 색과 굵기로, 모서리를 둥글린다. */
function LevelIcon({ level }: { level: Level }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-5.5 shrink-0"
    >
      {level === "error" ? (
        <>
          <circle cx="12" cy="12" r="10" className="fill-accent-red" />
          <path d="m8.8 8.8 6.4 6.4m0-6.4-6.4 6.4" stroke="#fff" strokeWidth="2.2" />
        </>
      ) : (
        <>
          <path d="M12 5 20.2 19H3.8z" fill="#ffc31f" stroke="#ffc31f" strokeWidth="5" />
          <path d="M12 8.6v5" stroke="#000c1e" strokeWidth="2.2" />
          <circle cx="12" cy="17.4" r="1.35" fill="#000c1e" />
        </>
      )}
    </svg>
  );
}

/** 코드 편집기처럼 틀린 부분에만 물결선을 긋는다. */
function MarkedValue({ problem: { value, mark, level } }: { problem: Problem }) {
  const waveClass = `underline decoration-wavy decoration-from-font underline-offset-4 ${
    level === "error" ? "decoration-accent-red" : "decoration-[#d99a00]"
  }`;
  if (!value) return <span className={`text-gray-700 ${waveClass}`}>비어 있음</span>;

  // 같은 글이 여러 번 있으면 마지막 것이 잘못된 쪽이다. (겹친 옵션, 종료 시각)
  const start = mark ? value.lastIndexOf(mark) : 0;
  const end = mark ? start + mark.length : value.length;
  return (
    <>
      {value.slice(0, start)}
      <span className={waveClass}>{value.slice(start, end)}</span>
      {value.slice(end)}
    </>
  );
}

function ProblemGroup({ problems }: { problems: Problem[] }) {
  const [first] = problems;
  if (!first) return null;
  return (
    <section>
      <div className="flex items-center justify-between gap-4 border-gray-200 border-b bg-gray-100 px-4 py-2.5 md:px-5">
        <h3 className="min-w-0 truncate font-medium text-body2 text-primary-950">
          <span className="mr-2 text-gray-700">
            {first.order === undefined ? "활동" : `${first.order}번 질문`}
          </span>
          {first.title}
        </h3>
        <a
          href={`https://www.notion.so/${first.pageId.replaceAll("-", "")}`}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 font-medium text-body2 text-primary-600 underline-offset-4 hover:underline"
        >
          노션에서 고치기
        </a>
      </div>
      <ul className="divide-y divide-gray-200">
        {problems.map((problem) => (
          <li
            key={`${problem.column}-${problem.message}`}
            className="flex gap-3 px-4 py-3.5 md:px-5"
          >
            <span className="flex h-6 items-center">
              <LevelIcon level={problem.level} />
              <span className="sr-only">{LEVEL_LABEL[problem.level]}</span>
            </span>
            <div className="min-w-0 flex-1 md:flex md:gap-4">
              <p className="shrink-0 text-body1 text-gray-700 md:w-28">{problem.column}</p>
              <div className="min-w-0">
                <p className="break-words font-medium text-body1 text-primary-950">
                  <MarkedValue problem={problem} />
                </p>
                <p className="mt-1.5 break-keep text-body2 text-gray-700">{problem.message}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** 고칠 곳을 코드 편집기의 문제 목록처럼 보여 준다. 노션 페이지마다 묶고, 어느 칸의 어느 글자인지 짚는다. */
export function ProblemList({ problems }: { problems: Problem[] }) {
  if (problems.length === 0) {
    return (
      <p className="mt-8 flex items-center gap-2 rounded-2xl bg-gray-100 px-5 py-4 font-medium text-body1 text-primary-950">
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-5">
          <circle cx="10" cy="10" r="8" className="fill-primary-600" />
          <path d="m6.5 10.2 2.4 2.4 4.6-4.9" stroke="#fff" strokeWidth="1.8" />
        </svg>
        고칠 곳이 없어요
      </p>
    );
  }

  const levels = (["error", "warning"] as const)
    .map((level) => ({ level, count: problems.filter((item) => item.level === level).length }))
    .filter(({ count }) => count > 0);
  return (
    <div className="mt-8">
      <h2 className="flex flex-wrap gap-x-5 gap-y-2 font-medium text-body1 text-primary-950">
        {levels.map(({ level, count }) => (
          <span key={level} className="flex items-center gap-1.5">
            <LevelIcon level={level} />
            {LEVEL_LABEL[level]} {count}
          </span>
        ))}
      </h2>
      <div className="mt-4 divide-y divide-gray-200 overflow-hidden rounded-2xl border border-gray-200 bg-white">
        {Object.entries(groupBy(problems, ({ pageId }) => pageId)).map(([pageId, items]) => (
          <ProblemGroup
            key={pageId}
            problems={items.toSorted((a, b) => a.level.localeCompare(b.level))}
          />
        ))}
      </div>
    </div>
  );
}
