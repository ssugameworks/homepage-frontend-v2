import type { NotionFieldSpec } from "@/features/apply-form";

/**
 * 한 줄 옆을 지나는 갈래. 숫자는 왼쪽부터 센 자리이고 0번은 모두가 지나는 줄이다.
 * from은 위에서 갈라져 나온 자리, to는 아래에서 합쳐지는 자리다. 곧게 지나가면 둘 다 없다.
 */
export type Lane = { column: number; from?: number; to?: number };
export type FlowRow = {
  id: string;
  lanes: Lane[];
  /** 이 줄의 내용이 놓이는 갈래. */
  column: number;
} & ({ kind: "branch"; values: string[] } | { kind: "question"; field: NotionFieldSpec });

type Condition = { key: string; parentId: string; values: string[] };
type Item = { path: Condition[] } & (
  | { kind: "branch"; values: string[] }
  | { kind: "question"; field: NotionFieldSpec }
);

/** 갈래가 바뀔 때마다 어떤 답의 갈래인지 알리는 줄을 끼워 넣는다. */
function toItems(fields: NotionFieldSpec[]): Item[] {
  const pathById = new Map<string, Condition[]>();
  let previousKey: string | undefined;
  return fields.flatMap((field) => {
    const { showIf } = field;
    const condition = showIf && {
      key: JSON.stringify([showIf.fieldId, [...showIf.values].sort()]),
      parentId: showIf.fieldId,
      values: showIf.values,
    };
    const path = condition ? [...(pathById.get(condition.parentId) ?? []), condition] : [];
    pathById.set(field.id, path);

    const items: Item[] = [{ kind: "question", field, path }];
    if (condition && condition.key !== previousKey) {
      items.unshift({ kind: "branch", values: condition.values, path });
    }
    previousKey = condition?.key;
    return items;
  });
}

/** 어떤 답을 골라도 갈래로 가면, 갈래 옆으로 그냥 지나가는 사람이 없다. */
function isCovered(parent: NotionFieldSpec | undefined, branches: Condition[]) {
  if (!parent?.required || parent.kind !== "single_choice") return false;
  const values = new Set(branches.flatMap((branch) => branch.values));
  return parent.options?.every((option) => values.has(option)) ?? false;
}

/**
 * 답에 따라 갈라지는 질문을 그릴 수 있게 줄마다 지나는 갈래를 정한다.
 * 같은 질문에서 나온 갈래는 한곳에서 나란히 갈라지고 한곳에서 합쳐져, 그중 하나만 지난다는 것을 보여 준다.
 */
export function toFlowRows(fields: NotionFieldSpec[]): FlowRow[] {
  const items = toItems(fields);
  const lanes: Lane[][] = items.map(() => []);
  const columns = items.map(() => 0);

  /** indices의 줄을 column에 놓고, 안에서 쓴 가장 오른쪽 자리를 돌려준다. */
  const place = (
    indices: number[],
    level: number,
    column: number,
    span: { start: number; end: number; from?: number; to?: number }
  ): number => {
    const covered = new Set<number>();
    let lastColumn = column;

    for (let i = 0; i < indices.length; ) {
      const index = indices[i] ?? 0;
      const parentId = items[index]?.path[level]?.parentId;
      if (!parentId) {
        columns[index] = column;
        i += 1;
        continue;
      }

      const branches = new Map<string, { condition: Condition; indices: number[] }>();
      const start = index;
      let end = index;
      for (; i < indices.length; i += 1) {
        const next = indices[i] ?? 0;
        const condition = items[next]?.path[level];
        if (condition?.parentId !== parentId) break;
        const branch = branches.get(condition.key) ?? { condition, indices: [] };
        branch.indices.push(next);
        branches.set(condition.key, branch);
        end = next;
      }

      const parent = fields.find((field) => field.id === parentId);
      if (
        isCovered(
          parent,
          [...branches.values()].map(({ condition }) => condition)
        )
      ) {
        for (let row = start; row <= end; row += 1) covered.add(row);
      }
      // 바깥 갈래와 같은 줄에서 시작하거나 끝나면 바깥 갈래가 만나는 자리로 바로 잇는다.
      const from = start === span.start ? (span.from ?? column) : column;
      const to = end === span.end ? (span.to ?? column) : column;
      let nextColumn = column + 1;
      for (const branch of branches.values()) {
        const last = place(branch.indices, level + 1, nextColumn, { start, end, from, to });
        lastColumn = Math.max(lastColumn, last);
        nextColumn = last + 1;
      }
    }

    for (let row = span.start; row <= span.end; row += 1) {
      if (covered.has(row)) continue;
      lanes[row]?.push({
        column,
        from: row === span.start ? span.from : undefined,
        to: row === span.end ? span.to : undefined,
      });
    }
    return lastColumn;
  };

  if (items.length > 0) {
    place([...items.keys()], 0, 0, { start: 0, end: items.length - 1 });
  }

  return items.map((item, index) => {
    const base = {
      lanes: (lanes[index] ?? []).sort((a, b) => a.column - b.column),
      column: columns[index] ?? 0,
    };
    return item.kind === "question"
      ? { ...base, id: item.field.id, kind: item.kind, field: item.field }
      : { ...base, id: `branch-${index}`, kind: item.kind, values: item.values };
  });
}
