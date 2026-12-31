import { type Env, queryDataSource } from "./_lib/notion";
import { toSiteSettings } from "./_lib/siteSettings";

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
  const cacheKey = new Request("https://cache.local/settings");
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  const { results } = await queryDataSource(env, env.NOTION_SETTINGS_DATA_SOURCE_ID, {});
  const settings = toSiteSettings(results);
  if (!settings.payment || !settings.contactEmail) {
    console.error("사이트 설정에 비었거나 잘못된 항목이 있어요");
  }

  const response = Response.json(settings, { headers: { "Cache-Control": CACHE_CONTROL } });
  context.waitUntil(cache.put(cacheKey, response.clone()));
  return response;
}
