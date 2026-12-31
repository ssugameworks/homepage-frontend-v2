export type KVNamespace = {
  get: (key: string) => Promise<string | null>;
  put: (key: string, value: string, options?: { expirationTtl?: number }) => Promise<void>;
  delete: (key: string) => Promise<void>;
};

export class SubmitLockedError extends Error {
  constructor() {
    super("이미 처리 중인 요청이 있어요. 잠시 후 다시 시도해 주세요");
    this.name = "SubmitLockedError";
  }
}

/** Cloudflare KV의 expirationTtl 최솟값이 60초다. 더 작으면 put이 400으로 거부된다. */
const LOCK_TTL_SECONDS = 60;

/**
 * Cloudflare KV는 compare-and-swap을 지원하지 않아 완전한 원자적 락은 아니다.
 * get→put 사이의 경합 창을 Notion 조회+쓰기 왕복(수백 ms~1s) 대신 KV 왕복(수십 ms) 수준으로
 * 크게 좁혀, 동시 제출로 인한 Notion 중복 페이지 생성 가능성을 실질적으로 낮춘다.
 *
 * KV를 쓰지 못하면(하루 한도를 넘겼을 때 등) 락 없이 진행한다. 드물게 두 줄이 생기는 편이 제출을 못 받는 것보다 낫다.
 */
export async function withSubmitLock<T>(
  kv: KVNamespace | undefined | null,
  key: string,
  fn: () => Promise<T>
): Promise<T> {
  if (!kv) {
    console.warn(
      "[Lock] SUBMIT_LOCKS KV namespace is not bound. Proceeding without distributed lock."
    );
    return await fn();
  }

  const lockKey = `submit-lock:${key}`;
  try {
    if (await kv.get(lockKey)) throw new SubmitLockedError();
    await kv.put(lockKey, "1", { expirationTtl: LOCK_TTL_SECONDS });
  } catch (err) {
    if (err instanceof SubmitLockedError) throw err;
    console.error("[Lock] KV is unavailable. Proceeding without distributed lock.", err);
    return await fn();
  }

  try {
    return await fn();
  } finally {
    // 해제에 실패해도 TTL로 풀린다. 이미 저장된 제출을 실패로 응답하지 않도록 에러를 삼킨다.
    await kv.delete(lockKey).catch((err) => console.error("[Lock] failed to release", err));
  }
}
