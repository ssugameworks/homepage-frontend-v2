import { getActivityFieldRows } from "../_lib/activityForm";
import { toActivityListItem } from "../_lib/activityListItem";
import {
  type ActivityProblem,
  collectActivityProblems,
  findActivityProblems,
  inspectFieldRows,
} from "../_lib/activityProblems";
import { getClientIp } from "../_lib/clientIp";
import {
  type Env,
  findActivityById,
  isPublished,
  NotionApiError,
  type NotionPage,
  queryDataSource,
  richText,
} from "../_lib/notion";
import { enforceRateLimit, RateLimitedError } from "../_lib/rateLimit";

type Context = { params: { id: string }; env: Env; request: Request };

const RATE_LIMIT = { limit: 30, windowSeconds: 60 };
const NO_STORE = { "Cache-Control": "no-store" };

async function inspectForm(env: Env, activity: NotionPage) {
  let rows: NotionPage[];
  try {
    rows = await getActivityFieldRows(env, activity.id);
  } catch (error) {
    // 정렬에 쓰는 "순서" 칸이 없으면 노션이 400을 준다.
    if (!(error instanceof NotionApiError) || error.status !== 400) throw error;
    const found = collectActivityProblems(activity);
    found.error(
      { column: "신청 질문", value: "순서" },
      "질문을 읽지 못했어요. 신청 질문 표에 순서 칸이 있는지 확인해 주세요"
    );
    return { fields: [], problems: found.problems };
  }
  return inspectFieldRows(rows);
}

async function findDuplicateSlug(env: Env, activity: NotionPage): Promise<ActivityProblem[]> {
  const slug = richText("slug", activity);
  if (!slug) return [];
  const { results } = await queryDataSource(env, env.NOTION_ACTIVITY_DATA_SOURCE_ID, {
    filter: { property: "slug", rich_text: { equals: slug } },
  });
  const { problems, error } = collectActivityProblems(activity);
  if (results.some((page) => page.id !== activity.id)) {
    error({ column: "slug", value: slug }, "다른 활동과 slug가 같아요. 바꾸거나 비워 주세요");
  }
  return problems;
}

/** 초안을 포함한 활동을 노션 페이지 ID로 보여 준다. 링크를 아는 사람만 볼 수 있고 신청은 받지 않는다. */
export async function onRequestGet(context: Context) {
  const { env, params, request } = context;

  const ip = getClientIp(request, env) ?? "unknown";
  try {
    await enforceRateLimit(`preview:${ip}`, RATE_LIMIT);
  } catch (error) {
    if (error instanceof RateLimitedError) {
      return Response.json({ error: error.message }, { status: 429, headers: NO_STORE });
    }
    throw error;
  }

  const activity = await findActivityById(env, params.id);
  if (!activity) {
    return Response.json({ error: "활동을 찾을 수 없어요" }, { status: 404, headers: NO_STORE });
  }

  const [form, duplicateSlug] = await Promise.all([
    inspectForm(env, activity),
    findDuplicateSlug(env, activity),
  ]);

  return Response.json(
    {
      isDraft: !isPublished(activity),
      activity: toActivityListItem(activity),
      fields: form.fields,
      problems: [...findActivityProblems(activity), ...duplicateSlug, ...form.problems],
    },
    { headers: NO_STORE }
  );
}
