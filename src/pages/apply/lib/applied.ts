const storageKey = (slug: string) => `applied:${slug}`;

/** 로그인이 없어서, 이 탭에서 신청을 마친 활동만 기억한다. */
export function hasApplied(slug: string): boolean {
  try {
    return sessionStorage.getItem(storageKey(slug)) !== null;
  } catch {
    return false;
  }
}

export function markApplied(slug: string) {
  try {
    sessionStorage.setItem(storageKey(slug), "1");
  } catch {
    // 저장할 수 없는 브라우저에서는 새로고침하면 다시 신청하기로 보인다.
  }
}
