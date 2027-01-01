import { type NotionPage, numberProp, select, title } from "./notion";

export type Roster = { year: number; executives: { name: string; role: string }[] };

/**
 * 노션 "임원진 명단" 표를 최근 연도부터 해마다 묶는다.
 * 적는 중인 줄이 나오지 않게 이름, 직책, 연도가 모두 있는 줄만 보여 준다.
 */
export function toRosters(rows: NotionPage[]): Roster[] {
  const byYear = new Map<number, Roster["executives"]>();
  for (const row of rows) {
    const name = title("이름", row).trim();
    const role = select("직책", row);
    const year = numberProp("연도", row);
    if (!name || !role || !Number.isInteger(year) || year <= 0) continue;
    byYear.set(year, [...(byYear.get(year) ?? []), { name, role }]);
  }
  return [...byYear]
    .map(([year, executives]) => ({ year, executives }))
    .sort((a, b) => b.year - a.year);
}
