import { type Env, queryAllPages } from "./_lib/notion";
import { toRosters } from "./_lib/rosters";

/** 노션에서 고친 내용이 금방 보이도록 짧게 두고, 브라우저에는 저장하지 않는다. */
const CACHE_CONTROL = "public, max-age=0, s-maxage=30";

/** 노션 "임원진 명단" 표. 비밀값이 아니라서 배포 설정에 따로 넣지 않는다. */
const EXECUTIVE_DATA_SOURCE_ID = "448a9809-6c8a-817b-afc1-000b86976ed6";

type Context = {
  env: Env;
  waitUntil: (promise: Promise<unknown>) => void;
};

export async function onRequestGet(context: Context) {
  const { env } = context;

  // `caches.default` is a Cloudflare Workers runtime extension, not in the DOM lib types.
  const cache = (caches as unknown as { default: Cache }).default;
  const cacheKey = new Request("https://cache.local/executives");
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  const rows = await queryAllPages(env, EXECUTIVE_DATA_SOURCE_ID, {
    filter: { property: "공개", checkbox: { equals: true } },
  });

  const response = Response.json(
    { rosters: toRosters(rows) },
    { headers: { "Cache-Control": CACHE_CONTROL } }
  );
  context.waitUntil(cache.put(cacheKey, response.clone()));
  return response;
}
