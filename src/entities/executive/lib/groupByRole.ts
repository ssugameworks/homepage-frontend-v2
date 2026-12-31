import type { Executive } from "../model/types";

const ROLE_ORDER = ["회장", "부회장", "총무", "운영진"];

/** 직책 순서대로 묶고, 같은 직책은 이름 가나다순으로 놓는다. 목록에 없는 직책은 뒤에 온다. */
export function groupByRole(executives: Executive[]): { role: string; members: Executive[] }[] {
  const groups = new Map<string, Executive[]>();
  for (const executive of executives) {
    groups.set(executive.role, [...(groups.get(executive.role) ?? []), executive]);
  }
  const rank = (role: string) => {
    const index = ROLE_ORDER.indexOf(role);
    return index === -1 ? ROLE_ORDER.length : index;
  };
  return [...groups]
    .map(([role, members]) => ({
      role,
      members: members.toSorted((a, b) => a.name.localeCompare(b.name, "ko")),
    }))
    .sort((a, b) => rank(a.role) - rank(b.role));
}
