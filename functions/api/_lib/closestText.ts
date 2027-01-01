/** 한 글자를 넣고 빼고 바꿔 같은 글이 되기까지의 횟수. */
function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      current.push(
        Math.min(
          (previous[j] ?? 0) + 1,
          (current[j - 1] ?? 0) + 1,
          (previous[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1)
        )
      );
    }
    previous = current;
  }
  return previous[b.length] ?? 0;
}

/** 오타로 보일 만큼 비슷한 후보를 찾는다. "맨토"와 "멘토"도 가깝게 보도록 자모로 풀어서 비교한다. */
export function findClosestText(value: string, candidates: string[]): string | null {
  const normalize = (text: string) => text.normalize("NFD").replace(/\s/g, "").toLowerCase();
  const target = normalize(value);
  let closest: { text: string; distance: number } | null = null;
  for (const text of candidates) {
    const candidate = normalize(text);
    const distance = editDistance(target, candidate);
    if (distance > Math.max(target.length, candidate.length) / 3) continue;
    if (!closest || distance < closest.distance) closest = { text, distance };
  }
  return closest?.text ?? null;
}
