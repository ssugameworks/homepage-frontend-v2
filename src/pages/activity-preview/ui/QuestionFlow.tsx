import { type ReactNode, useId } from "react";
import type { NotionFieldSpec } from "@/features/apply-form";
import { type Lane, toFlowRows } from "../model/flow";

const LANE_WIDTH = 24;
/** 질문의 첫 줄 가운데. 점과 곡선의 끝이 여기에 놓인다. */
const DOT_Y = 32;
const MAIN_LANES: Lane[] = [{ column: 0 }];
/** 나란히 지나는 갈래를 구분하는 색. 흰 바탕에서 글자로도 읽힌다. */
const BRANCH_COLORS = ["var(--color-primary-600)", "#0f766e", "#7c3aed", "#b45309"];

const laneX = (column: number) => column * LANE_WIDTH + 6;
const laneColor = (column: number) =>
  column === 0 ? "var(--color-gray-300)" : BRANCH_COLORS[(column - 1) % BRANCH_COLORS.length];

/** 갈라져 나온 줄의 색에서 갈래의 색으로 서서히 바뀌고, 합쳐질 때는 거꾸로 돌아간다. */
function Curve({
  column,
  target,
  side,
}: {
  column: number;
  target: number;
  side: "top" | "bottom";
}) {
  const gradientId = useId();
  const width = (column - target) * LANE_WIDTH;
  const colors = [laneColor(target), laneColor(column)];
  if (side === "bottom") colors.reverse();
  const [start, end] = side === "top" ? [1, width + 1] : [width + 1, 1];
  return (
    <svg
      aria-hidden="true"
      width={width + 2}
      height={DOT_Y}
      fill="none"
      className="absolute"
      style={{ left: laneX(target) - 1, [side]: 0 }}
    >
      {/* 세로로 곧은 부분에서도 색이 보이도록 도형이 아니라 그림 전체 높이를 기준으로 잡는다. */}
      <linearGradient
        id={gradientId}
        gradientUnits="userSpaceOnUse"
        x1={0}
        y1={0}
        x2={0}
        y2={DOT_Y}
      >
        <stop offset="0" stopColor={colors[0]} />
        <stop offset="1" stopColor={colors[1]} />
      </linearGradient>
      <path
        d={`M${start} 0C${start} ${DOT_Y / 2} ${end} ${DOT_Y / 2} ${end} ${DOT_Y}`}
        stroke={`url(#${gradientId})`}
        strokeWidth={2}
      />
    </svg>
  );
}

function LaneLine({ lane: { column, from, to } }: { lane: Lane }) {
  return (
    <div style={{ color: laneColor(column) }}>
      <div
        className="absolute w-0.5 bg-current"
        style={{
          left: laneX(column) - 1,
          // 줄 높이가 소수여도 이어지는 곳이 벌어져 보이지 않게 1px씩 겹친다.
          top: from === undefined ? 0 : DOT_Y - 1,
          bottom: to === undefined ? -1 : DOT_Y - 1,
        }}
      />
      {from === undefined ? null : <Curve column={column} target={from} side="top" />}
      {to === undefined ? null : <Curve column={column} target={to} side="bottom" />}
    </div>
  );
}

function FlowItem({
  lanes,
  gutter,
  dot,
  end,
  children,
}: {
  lanes: Lane[];
  gutter: number;
  /** 점을 찍을 갈래. */
  dot?: number;
  /** 흐름의 처음과 끝에서는 점 바깥으로 줄을 긋지 않는다. */
  end?: "first" | "last";
  children: ReactNode;
}) {
  return (
    <li className="relative" style={{ paddingLeft: gutter }}>
      <div
        aria-hidden
        className="absolute left-0"
        style={{
          top: end === "first" ? DOT_Y : 0,
          bottom: end === "last" ? undefined : 0,
          height: end === "last" ? DOT_Y : undefined,
        }}
      >
        {lanes.map((lane) => (
          <LaneLine key={lane.column} lane={lane} />
        ))}
      </div>
      {dot === undefined ? null : (
        <span
          aria-hidden
          className="absolute size-3 rounded-full"
          style={{
            left: laneX(dot) - 6,
            top: DOT_Y - 6,
            background: dot === 0 ? "var(--color-primary-950)" : laneColor(dot),
          }}
        />
      )}
      {children}
    </li>
  );
}

/** “멘토” 또는 “운영진”을 고르면. 한글로 끝나지 않으면 조사를 정할 수 없어 둘 다 적는다. */
function describeBranch(values: string[]) {
  const answer = values.map((value) => `“${value}”`).join(" 또는 ");
  const code = (values.at(-1)?.slice(-1).charCodeAt(0) ?? 0) - 0xac00;
  const isHangul = code >= 0 && code < 11172;
  const particle = isHangul ? (code % 28 === 0 ? "를" : "을") : "을(를)";
  return `${answer}${particle} 고르면`;
}

/** 질문을 한 줄에 꿰어 보여 주고, 답에 따라 달라지면 깃 그래프처럼 가른다. 학번에서 시작해 제출에서 끝난다. */
export function QuestionFlow({
  fields,
  renderField,
}: {
  fields: NotionFieldSpec[];
  renderField: (field: NotionFieldSpec) => ReactNode;
}) {
  const rows = toFlowRows(fields);
  const lastColumn = Math.max(...rows.map(({ column }) => column));
  const gutter = (lastColumn + 1) * LANE_WIDTH + 8;
  const endpointClass = "py-5 font-medium text-body1 text-gray-700";
  return (
    <ol className="mt-4">
      <FlowItem lanes={MAIN_LANES} gutter={gutter} dot={0} end="first">
        <p className={endpointClass}>학번 확인</p>
      </FlowItem>
      {rows.map((row) =>
        row.kind === "branch" ? (
          <FlowItem key={row.id} lanes={row.lanes} gutter={gutter}>
            <p
              className="break-keep pt-8 font-bold text-body1"
              style={{ color: laneColor(row.column) }}
            >
              {describeBranch(row.values)}
            </p>
          </FlowItem>
        ) : (
          <FlowItem key={row.id} lanes={row.lanes} gutter={gutter} dot={row.column}>
            <div className="py-5">{renderField(row.field)}</div>
          </FlowItem>
        )
      )}
      <FlowItem lanes={MAIN_LANES} gutter={gutter} dot={0} end="last">
        <p className={endpointClass}>제출</p>
      </FlowItem>
    </ol>
  );
}
