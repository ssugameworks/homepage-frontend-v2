import {
  type ActivityFieldSpec,
  ActivityFormConfigError,
  getActivityFieldSpecs,
  validateActivityAnswers,
} from "../../_lib/activityForm";
import { getClientIp } from "../../_lib/clientIp";
import { SubmitLockedError, withSubmitLock } from "../../_lib/lock";
import {
  applyStatus,
  createPage,
  type Env,
  findPublishedActivity,
  queryDataSource,
  richText,
  todayKstDateString,
  toRichText,
  updatePage,
} from "../../_lib/notion";
import { saveToResponseTable, toReadableAnswers } from "../../_lib/responseTable";
import { verifyTurnstile } from "../../_lib/turnstile";

type SubmitBody = {
  studentId?: string;
  answers?: Record<string, unknown>;
  privacyConsent?: boolean;
  overseasTransferConsent?: boolean;
  turnstileToken?: string;
};

type Context = {
  params: { slug: string };
  env: Env;
  request: Request;
  waitUntil: (promise: Promise<unknown>) => void;
};

/** 모든 활동이 함께 쓰는 응답 DB에 적는다. 활동의 신청 결과 표에 적지 못했을 때만 쓴다. */
async function saveToSharedResponses(
  env: Env,
  activityId: string,
  studentId: string,
  answers: string
) {
  const { results } = await queryDataSource(env, env.NOTION_RESPONSE_DATA_SOURCE_ID, {
    filter: {
      and: [
        { property: "활동", relation: { contains: activityId } },
        { property: "학번", title: { equals: studentId } },
      ],
    },
  });
  const properties = {
    응답: { rich_text: toRichText(answers) ?? [] },
    검토상태: { select: { name: "신규" } },
  };

  const existing = results[0];
  if (existing) {
    await updatePage(env, existing.id, properties);
  } else {
    await createPage(env, env.NOTION_RESPONSE_DATA_SOURCE_ID, {
      학번: { title: [{ text: { content: studentId } }] },
      활동: { relation: [{ id: activityId }] },
      ...properties,
    });
  }
}

export async function onRequestPost(context: Context) {
  const { env, request } = context;
  const { slug } = context.params;

  let body: SubmitBody;
  try {
    const parsed: unknown = await request.json();
    if (typeof parsed !== "object" || parsed === null) {
      return Response.json({ error: "요청 형식이 올바르지 않아요" }, { status: 400 });
    }
    body = parsed as SubmitBody;
  } catch {
    return Response.json({ error: "요청 형식이 올바르지 않아요" }, { status: 400 });
  }

  if (typeof body.studentId !== "string" || typeof body.turnstileToken !== "string") {
    return Response.json({ error: "필수 정보가 없어요" }, { status: 400 });
  }
  const studentId = body.studentId.trim();
  if (!studentId || !/^\d{8}$/.test(studentId) || !body.turnstileToken) {
    return Response.json({ error: "필수 정보가 없어요" }, { status: 400 });
  }
  if (body.privacyConsent !== true || body.overseasTransferConsent !== true) {
    return Response.json(
      { error: "개인정보 수집·이용과 국외 이전에 모두 동의해주세요" },
      { status: 400 }
    );
  }
  if (body.answers != null && (typeof body.answers !== "object" || Array.isArray(body.answers))) {
    return Response.json({ error: "답변 형식이 올바르지 않아요" }, { status: 400 });
  }
  const answers = body.answers ?? {};

  const verified = await verifyTurnstile(
    env.TURNSTILE_SECRET_KEY,
    body.turnstileToken,
    getClientIp(request, env)
  );
  if (!verified) {
    return Response.json(
      { error: "사람인지 확인할 수 없었어요. 다시 시도해 주세요" },
      { status: 400 }
    );
  }

  const activity = await findPublishedActivity(env, slug);
  if (!activity) {
    return Response.json({ error: "폼을 찾을 수 없어요" }, { status: 404 });
  }
  const status = applyStatus(activity);
  // 신청서는 410을 보고 다시 제출하는 대신 다른 활동으로 안내한다.
  if (status === "closed") {
    return Response.json({ error: "신청이 마감됐어요" }, { status: 410 });
  }
  if (status === "before") {
    return Response.json({ error: "아직 신청 기간이 아니에요" }, { status: 400 });
  }

  // 프론트의 학번 확인 스텝은 우회 가능하므로, 제출을 실제로 기록하기 전에 서버에서도 검증한다.
  const { results: memberResults } = await queryDataSource(
    env,
    env.NOTION_REGISTER_DATA_SOURCE_ID,
    {
      filter: { property: "학번", title: { equals: studentId } },
    }
  );
  const member = memberResults[0];
  if (!member) {
    return Response.json({ error: "가입한 기록이 없어요" }, { status: 403 });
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
  const validationError = validateActivityAnswers(fields, answers);
  if (validationError) {
    return Response.json({ error: validationError }, { status: 400 });
  }
  const readable = toReadableAnswers(fields, answers);
  if (!toRichText(readable)) {
    return Response.json({ error: "답변이 너무 길어요" }, { status: 400 });
  }

  try {
    await withSubmitLock(env.SUBMIT_LOCKS, `forms:${activity.id}:${studentId}`, async () => {
      try {
        await saveToResponseTable(
          env,
          activity.id,
          fields,
          { studentId, name: richText("이름", member), appliedOn: todayKstDateString() },
          answers,
          context.waitUntil.bind(context)
        );
      } catch (err) {
        if (err instanceof SubmitLockedError) throw err;
        // 운영진이 표의 칸을 바꿨거나 노션이 표를 거부해도 신청은 잃지 않는다.
        console.error("[Submit] failed to save to the response table", err);
        await saveToSharedResponses(env, activity.id, studentId, readable);
      }
    });
  } catch (err) {
    if (err instanceof SubmitLockedError) {
      return Response.json({ error: err.message }, { status: 429 });
    }
    throw err;
  }

  return Response.json({ ok: true });
}
