import { toActivityListItem } from "./_lib/activityListItem";
import { type Env, queryDataSource } from "./_lib/notion";

/** 노션에서 고친 내용이 금방 보이도록 짧게 두고, 브라우저에는 저장하지 않는다. */
const CACHE_CONTROL = "public, max-age=0, s-maxage=30";

type Context = {
  env: Env;
  waitUntil: (promise: Promise<unknown>) => void;
};

export async function onRequestGet(context: Context) {
  const { env } = context;

  // `caches.default` is a Cloudflare Workers runtime extension, not in the DOM lib types.
  const cache = (caches as unknown as { default: Cache }).default;
  const cacheKey = new Request("https://cache.local/activities");
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  const { results } = await queryDataSource(env, env.NOTION_ACTIVITY_DATA_SOURCE_ID, {
    filter: { property: "상태", select: { does_not_equal: "초안" } },
    sorts: [{ property: "신청기간", direction: "descending" }],
  });

  const activities = results.map(toActivityListItem);

  const response = Response.json({ activities }, { headers: { "Cache-Control": CACHE_CONTROL } });
  context.waitUntil(cache.put(cacheKey, response.clone()));
  return response;
}
