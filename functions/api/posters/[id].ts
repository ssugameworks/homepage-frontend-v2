import { type Env, filesUrl, findActivityById, select, toPageId } from "../_lib/notion";
import { fetchPoster, posterCacheKey, posterVersion } from "../_lib/poster";

type Context = {
  params: { id: string };
  env: Env;
  request: Request;
  waitUntil: (promise: Promise<unknown>) => void;
};

const NO_STORE = { "Cache-Control": "no-store" };

/** 공개된 활동의 포스터를 Cloudflare에 저장해 두고 보내 준다. */
export async function onRequestGet(context: Context) {
  const { env, params, request } = context;
  const pageId = toPageId(params.id);
  const version = new URL(request.url).searchParams.get("v");
  if (!pageId || !version) return new Response(null, { status: 404, headers: NO_STORE });

  // `caches.default` is a Cloudflare Workers runtime extension, not in the DOM lib types.
  const cache = (caches as unknown as { default: Cache }).default;
  const cacheKey = posterCacheKey(pageId, version);
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  const activity = await findActivityById(env, pageId);
  const source =
    activity && select("상태", activity) !== "초안" ? filesUrl("포스터", activity) : "";
  if (!activity || !source) return new Response(null, { status: 404, headers: NO_STORE });

  // 그사이 파일이 바뀌었으면 옛 주소에 새 그림이 저장되지 않게 하고, 노션 주소로 바로 보낸다.
  const poster = posterVersion(activity) === version ? await fetchPoster(activity) : null;
  if (!poster) {
    return new Response(null, { status: 302, headers: { ...NO_STORE, Location: source } });
  }

  context.waitUntil(cache.put(cacheKey, poster.clone()));
  return poster;
}
