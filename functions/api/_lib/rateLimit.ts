export class RateLimitedError extends Error {
  constructor() {
    super("요청이 너무 많아요. 잠시 후 다시 시도해 주세요");
    this.name = "RateLimitedError";
  }
}

type RateLimit = { limit: number; windowSeconds: number };

/**
 * 고정 윈도우 방식의 단순 rate limit. 하루 쓰기 한도가 있는 KV 대신 Cloudflare 캐시에 센다.
 * 캐시는 지역마다 따로 있고 읽기와 쓰기 사이에 틈이 있어 정확하지는 않지만,
 * 학번 전수조사 같은 대량 요청을 늦추기엔 충분하다. 캐시를 쓰지 못하면 요청을 막지 않는다.
 */
export async function enforceRateLimit(
  key: string,
  { limit, windowSeconds }: RateLimit,
  now = Date.now()
): Promise<void> {
  const window = Math.floor(now / 1000 / windowSeconds);
  const cacheKey = new Request(
    `https://cache.local/rate-limit/${encodeURIComponent(key)}/${window}`
  );

  let count: number;
  try {
    // `caches.default` is a Cloudflare Workers runtime extension, not in the DOM lib types.
    const cache = (caches as unknown as { default: Cache }).default;
    count = Number(await (await cache.match(cacheKey))?.text()) || 0;
    if (count < limit) {
      await cache.put(
        cacheKey,
        new Response(String(count + 1), {
          headers: { "Cache-Control": `public, max-age=${windowSeconds}` },
        })
      );
    }
  } catch (err) {
    console.error("[RateLimit] cache is unavailable", err);
    return;
  }
  if (count >= limit) throw new RateLimitedError();
}
