import type { ActivityFieldSpec } from "./activityForm";
import { withSubmitLock } from "./lock";
import {
  createPage,
  type Env,
  findChildDatabase,
  type NotionProperties,
  notionFetch,
  queryDataSource,
  RESPONSE_TABLE_TITLE,
  toRichText,
  updatePage,
} from "./notion";

/** 노션 보기 API는 이 버전부터 쓸 수 있다. 나머지 요청은 기존 버전을 그대로 쓴다. */
const VIEWS_VERSION = "2026-12-01";

/** 노션 고르기 칸의 선택지 이름은 100자까지다. */
const OPTION_LIMIT = 100;

const BASE_COLUMNS = {
  학번: { title: {} },
  이름: { rich_text: {} },
  신청일: { date: {} },
  검토상태: {
    select: {
      options: [
        { name: "신규", color: "blue" },
        { name: "확인함", color: "green" },
      ],
    },
  },
};

type Column = { id: string; type: string };
type ResponseTable = { databaseId: string; dataSourceId: string; columns: Map<string, Column> };

export type Applicant = { studentId: string; name: string; appliedOn: string };

/** 질문마다 쓸 칸 이름. 기본 칸이나 앞 질문과 이름이 같으면 뒤에 번호를 붙인다. */
export function columnNames(fields: ActivityFieldSpec[]): Map<string, string> {
  const used = new Set(Object.keys(BASE_COLUMNS));
  const names = new Map<string, string>();
  for (const field of fields) {
    const label = field.label.trim() || "질문";
    let name = label;
    for (let count = 2; used.has(name); count++) name = `${label} ${count}`;
    used.add(name);
    names.set(field.id, name);
  }
  return names;
}

function columnSchema({ kind, options = [] }: ActivityFieldSpec) {
  const choices = { options: options.map((name) => ({ name: name.slice(0, OPTION_LIMIT) })) };
  if (kind === "single_choice") return { select: choices };
  if (kind === "multi_choice") return { multi_select: choices };
  return { rich_text: {} };
}

/** 답을 칸의 형식에 맞춘다. 노션에서 칸 형식을 글로 바꿨어도 적을 수 있다. */
function toColumnValue(type: string, answer: unknown) {
  const items = (Array.isArray(answer) ? answer : [answer])
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
  if (type === "select") {
    return { select: items[0] ? { name: items[0].slice(0, OPTION_LIMIT) } : null };
  }
  if (type === "multi_select") {
    return { multi_select: items.map((name) => ({ name: name.slice(0, OPTION_LIMIT) })) };
  }
  if (type === "rich_text") return { rich_text: toRichText(items.join(", ")) ?? [] };
  throw new Error(`신청 결과 표에서 쓸 수 없는 칸 형식이에요: ${type}`);
}

/** 공용 응답 DB에 적을 글. 질문 아래에 답을 적고, 답하지 않은 질문은 뺀다. */
export function toReadableAnswers(
  fields: ActivityFieldSpec[],
  answers: Record<string, unknown>
): string {
  return fields
    .map((field) => {
      const answer = answers[field.id];
      const text = Array.isArray(answer) ? answer.join(", ") : String(answer ?? "").trim();
      return text && `${field.label}\n${text}`;
    })
    .filter(Boolean)
    .join("\n\n");
}

async function readTable(env: Env, databaseId: string): Promise<ResponseTable> {
  const database = (await notionFetch(env, `/databases/${databaseId}`)) as {
    data_sources: { id: string }[];
  };
  const dataSourceId = database.data_sources[0]?.id;
  if (!dataSourceId) throw new Error("신청 결과 표를 읽지 못했어요");
  const { properties } = (await notionFetch(env, `/data_sources/${dataSourceId}`)) as {
    properties: Record<string, Column>;
  };
  return { databaseId, dataSourceId, columns: new Map(Object.entries(properties)) };
}

/** 표에서 칸을 보여 줄 너비. 여기 없는 질문 칸은 형식에 따라 정한다. */
const BASE_WIDTHS: Record<string, number> = { 학번: 140, 이름: 90, 신청일: 130, 검토상태: 100 };

/** 처음 생긴 보기를 학번, 이름, 질문, 신청일, 검토상태 순으로 정리하고 긴 답은 줄을 바꿔 보여 준다. */
async function arrangeTableView(env: Env, table: ResponseTable, questions: string[]) {
  const { results } = (await notionFetch(
    env,
    `/views?database_id=${table.databaseId}`,
    undefined,
    VIEWS_VERSION
  )) as { results: { id: string }[] };
  const view = results[0];
  if (!view) return;
  const properties = ["학번", "이름", ...questions, "신청일", "검토상태"].flatMap((name) => {
    const column = table.columns.get(name);
    if (!column) return [];
    const width = BASE_WIDTHS[name] ?? (column.type === "rich_text" ? 320 : 170);
    return [{ property_id: column.id, visible: true, width }];
  });
  await notionFetch(
    env,
    `/views/${view.id}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        name: "신청 목록",
        configuration: { type: "table", properties, wrap_cells: true },
      }),
    },
    VIEWS_VERSION
  );
}

async function addChart(
  env: Env,
  table: ResponseTable,
  name: string,
  configuration: Record<string, unknown>
) {
  await notionFetch(
    env,
    "/views",
    {
      method: "POST",
      body: JSON.stringify({
        database_id: table.databaseId,
        data_source_id: table.dataSourceId,
        name,
        type: "chart",
        configuration: {
          type: "chart",
          y_axis: { aggregator: "count" },
          show_data_labels: true,
          height: "medium",
          ...configuration,
        },
      }),
    },
    VIEWS_VERSION
  );
}

/**
 * 새 표의 보기를 정리하고, 고르는 질문마다 하나씩과 날짜별 차트를 붙인다.
 * 하나가 실패해도 나머지는 만든다. 신청은 이와 상관없이 저장된다.
 */
async function addViews(env: Env, table: ResponseTable, fields: ActivityFieldSpec[]) {
  const names = columnNames(fields);
  const questions = fields.map((field) => names.get(field.id) ?? "");
  const steps = [() => arrangeTableView(env, table, questions)];
  for (const name of questions) {
    const column = table.columns.get(name);
    if (column?.type !== "select" && column?.type !== "multi_select") continue;
    const single = column.type === "select";
    steps.push(() =>
      addChart(env, table, name, {
        // 여러 개 고르는 질문은 합이 신청자 수를 넘으므로 비율 대신 막대로 보여 준다.
        chart_type: single ? "donut" : "bar",
        color_theme: single ? "colorful" : "blue",
        x_axis: { type: column.type, property_id: column.id, sort: { type: "manual" } },
      })
    );
  }
  const appliedOn = table.columns.get("신청일");
  if (appliedOn) {
    steps.push(() =>
      addChart(env, table, "날짜별 신청", {
        chart_type: "column",
        color_theme: "blue",
        x_axis: {
          type: "date",
          property_id: appliedOn.id,
          group_by: "day",
          sort: { type: "ascending" },
        },
      })
    );
  }
  // 만든 순서가 탭 순서가 되므로 하나씩 보낸다.
  for (const step of steps) {
    try {
      await step();
    } catch (error) {
      console.error("[ResponseTable] failed to set up a view", error);
    }
  }
}

async function createTable(
  env: Env,
  activityId: string,
  fields: ActivityFieldSpec[]
): Promise<ResponseTable> {
  const names = columnNames(fields);
  const questions = fields.map((field) => [names.get(field.id), columnSchema(field)]);
  const { id } = (await notionFetch(env, "/databases", {
    method: "POST",
    body: JSON.stringify({
      parent: { type: "page_id", page_id: activityId },
      title: [{ type: "text", text: { content: RESPONSE_TABLE_TITLE } }],
      is_inline: true,
      initial_data_source: { properties: { ...BASE_COLUMNS, ...Object.fromEntries(questions) } },
    }),
  })) as { id: string };
  return readTable(env, id);
}

/** 표를 만든 뒤에 늘어난 질문의 칸을 더한다. 지운 질문의 칸은 받은 답이 남도록 그대로 둔다. */
async function addMissingColumns(
  env: Env,
  table: ResponseTable,
  fields: ActivityFieldSpec[]
): Promise<ResponseTable> {
  const names = columnNames(fields);
  const missing = fields
    .map((field) => [names.get(field.id) ?? "", columnSchema(field)] as const)
    .filter(([name]) => !table.columns.has(name));
  if (missing.length === 0) return table;
  await notionFetch(env, `/data_sources/${table.dataSourceId}`, {
    method: "PATCH",
    body: JSON.stringify({ properties: Object.fromEntries(missing) }),
  });
  return readTable(env, table.databaseId);
}

/**
 * 활동 페이지 안의 "신청 결과" 표에 한 사람을 한 줄로, 질문마다 한 칸씩 적는다.
 * 같은 학번이 다시 내면 그 줄을 고친다. 표가 없으면 만들고, 뒤이어 보기와 차트를 꾸민다.
 */
export async function saveToResponseTable(
  env: Env,
  activityId: string,
  fields: ActivityFieldSpec[],
  applicant: Applicant,
  answers: Record<string, unknown>,
  waitUntil: (promise: Promise<unknown>) => void
): Promise<void> {
  const find = () => findChildDatabase(env, activityId, (title) => title === RESPONSE_TABLE_TITLE);

  let table: ResponseTable;
  const databaseId = await find();
  if (databaseId) {
    table = await addMissingColumns(env, await readTable(env, databaseId), fields);
  } else {
    // 첫 신청이 겹쳐도 표가 두 개 생기지 않게 한다.
    table = await withSubmitLock(env.SUBMIT_LOCKS, `response-table:${activityId}`, async () => {
      const created = await find();
      if (created) return addMissingColumns(env, await readTable(env, created), fields);
      const fresh = await createTable(env, activityId, fields);
      waitUntil(addViews(env, fresh, fields));
      return fresh;
    });
  }

  const names = columnNames(fields);
  const properties: NotionProperties = {
    이름: { rich_text: toRichText(applicant.name) ?? [] },
    신청일: { date: { start: applicant.appliedOn } },
    검토상태: { select: { name: "신규" } },
  };
  for (const field of fields) {
    const name = names.get(field.id) ?? "";
    const column = table.columns.get(name);
    if (!column) throw new Error("신청 결과 표에 질문 칸이 없어요");
    properties[name] = toColumnValue(column.type, answers[field.id]);
  }

  const { results } = await queryDataSource(env, table.dataSourceId, {
    filter: { property: "학번", title: { equals: applicant.studentId } },
  });
  if (results[0]) {
    await updatePage(env, results[0].id, properties);
  } else {
    await createPage(env, table.dataSourceId, {
      학번: { title: [{ text: { content: applicant.studentId } }] },
      ...properties,
    });
  }
}
