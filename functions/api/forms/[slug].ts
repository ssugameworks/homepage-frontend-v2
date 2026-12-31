import {
  type ActivityFieldSpec,
  ActivityFormConfigError,
  getActivityFieldSpecs,
} from "../_lib/activityForm";
import {
  applyPeriod,
  dateOnly,
  dateRange,
  type Env,
  findActivityBySlug,
  formatPeriod,
  richText,
  title,
} from "../_lib/notion";
import { posterUrl } from "../_lib/poster";

/** 노션에서 고친 내용이 금방 보이도록 짧게 두고, 브라우저에는 저장하지 않는다. */
const CACHE_CONTROL = "public, max-age=0, s-maxage=30";

type Context = {
  params: { slug: string };
  env: Env;
  waitUntil: (promise: Promise<unknown>) => void;
};

export async function onRequestGet(context: Context) {
  const { slug } = context.params;
  const env = context.env;

  // `caches.default` is a Cloudflare Workers runtime extension, not in the DOM lib types.
  const cache = (caches as unknown as { default: Cache }).default;
  const cacheKey = new Request(`https://cache.local/forms/${slug}`);
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  const activity = await findActivityBySlug(env, slug);
  if (!activity) {
    return Response.json({ error: "폼을 찾을 수 없어요" }, { status: 404 });
  }

  let fields: ActivityFieldSpec[];
  try {
    fields = await getActivityFieldSpecs(env, activity.id);
  } catch (error) {
    if (error instanceof ActivityFormConfigError) {
      return Response.json({ error: error.message }, { status: 500 });
    }
    throw error;
  }

  const activityPeriod = dateRange("활동기간", activity);
  const schema = {
    slug,
    title: title("활동명", activity),
    activity: {
      applyPeriod: formatPeriod(applyPeriod(activity)),
      activityPeriod: formatPeriod({
        start: dateOnly(activityPeriod.start),
        end: dateOnly(activityPeriod.end ?? ""),
      }),
      location: richText("장소", activity),
      description: richText("설명", activity),
      imageUrl: posterUrl(activity),
    },
    // 질문 DB가 없는 간단한 활동은 빈 배열을 반환한다.
    fields,
  };

  const response = Response.json(schema, {
    headers: { "Cache-Control": CACHE_CONTROL },
  });
  context.waitUntil(cache.put(cacheKey, response.clone()));
  return response;
}
