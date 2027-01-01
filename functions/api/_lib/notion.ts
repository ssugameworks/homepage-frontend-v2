import dayjs, { type Dayjs } from "dayjs";
import utc from "dayjs/plugin/utc";

import type { KVNamespace } from "./lock";

dayjs.extend(utc);

export type Env = {
  NOTION_TOKEN: string;
  NOTION_ACTIVITY_DATA_SOURCE_ID: string;
  NOTION_RESPONSE_DATA_SOURCE_ID: string;
  NOTION_REGISTER_DATA_SOURCE_ID: string;
  NOTION_SETTINGS_DATA_SOURCE_ID: string;
  TURNSTILE_SECRET_KEY: string;
  /** gameworks.pages.dev가 요청을 전달할 때 함께 보내는 비밀값 */
  PROXY_SECRET?: string;
  SUBMIT_LOCKS: KVNamespace;
};

const NOTION_VERSION = "2025-09-03";
const NOTION_API = "https://api.notion.com/v1";

export type NotionProperties = Record<string, unknown>;
export type NotionPage = { id: string; properties: NotionProperties };

export class NotionApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = "NotionApiError";
  }
}

function notionHeaders(env: Env, version: string) {
  return {
    Authorization: `Bearer ${env.NOTION_TOKEN}`,
    "Notion-Version": version,
    "Content-Type": "application/json",
  };
}

export async function notionFetch(
  env: Env,
  path: string,
  init?: RequestInit,
  version = NOTION_VERSION
) {
  const res = await fetch(`${NOTION_API}${path}`, {
    ...init,
    headers: notionHeaders(env, version),
  });
  if (!res.ok) {
    throw new NotionApiError(
      `Notion API ${path} failed: ${res.status} ${await res.text()}`,
      res.status
    );
  }
  return res.json();
}

/** 노션 칸 이름 뒤에는 안내로 "(필수)"나 "(선택)"을 붙일 수 있다. 코드에서는 떼고 부른다. */
function baseName(name: string): string {
  return name.replace(/\s*\((필수|선택)\)\s*$/, "");
}

function withBaseNames<T extends NotionPage>(page: T): T {
  const properties = Object.fromEntries(
    Object.entries(page.properties).map(([name, value]) => [baseName(name), value])
  );
  return { ...page, properties };
}

/** 데이터 소스별로 코드에서 부르는 이름을 노션의 실제 칸 이름에 잇는다. */
const actualNames = new Map<string, Map<string, string>>();

async function loadActualNames(env: Env, dataSourceId: string): Promise<Map<string, string>> {
  const { properties } = (await notionFetch(env, `/data_sources/${dataSourceId}`)) as {
    properties: Record<string, unknown>;
  };
  return new Map(Object.keys(properties).map((name) => [baseName(name), name]));
}

/** 필터와 정렬에 적힌 칸 이름을 노션의 실제 이름으로 바꾼다. */
function withActualNames(value: unknown, names: Map<string, string> | undefined): unknown {
  if (!names || typeof value !== "object" || value === null) return value;
  if (Array.isArray(value)) return value.map((item) => withActualNames(item, names));
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      key === "property" && typeof item === "string"
        ? (names.get(item) ?? item)
        : withActualNames(item, names),
    ])
  );
}

export async function queryDataSource(
  env: Env,
  dataSourceId: string,
  body: { filter?: unknown; sorts?: unknown[]; start_cursor?: string }
): Promise<{ results: NotionPage[]; next_cursor?: string | null }> {
  const query = async () => {
    const response: { results: NotionPage[]; next_cursor?: string | null } = await notionFetch(
      env,
      `/data_sources/${dataSourceId}/query`,
      {
        method: "POST",
        body: JSON.stringify(withActualNames(body, actualNames.get(dataSourceId))),
      }
    );
    return { ...response, results: response.results.map(withBaseNames) };
  };

  try {
    return await query();
  } catch (error) {
    // 없는 칸 이름으로 찾으면 400이 온다. 그사이 노션에서 이름이 바뀌었는지 확인하고 한 번만 다시 찾는다.
    if (!(error instanceof NotionApiError) || error.status !== 400) throw error;
    actualNames.set(dataSourceId, await loadActualNames(env, dataSourceId));
    return query();
  }
}

/** 노션은 한 번에 100줄까지만 준다. 해마다 쌓이는 표는 끝까지 이어서 읽는다. */
export async function queryAllPages(
  env: Env,
  dataSourceId: string,
  body: { filter?: unknown; sorts?: unknown[] }
): Promise<NotionPage[]> {
  const pages: NotionPage[] = [];
  let cursor: string | null | undefined;
  do {
    const { results, next_cursor } = await queryDataSource(env, dataSourceId, {
      ...body,
      ...(cursor ? { start_cursor: cursor } : {}),
    });
    pages.push(...results);
    cursor = next_cursor;
  } while (cursor);
  return pages;
}

/** 활동 페이지 안에서 신청을 모으는 표의 제목. 질문 DB와 이 제목으로 구분한다. */
export const RESPONSE_TABLE_TITLE = "신청 결과";

/** 페이지 안에 있는 DB 가운데 제목이 맞는 첫 번째 DB의 ID. */
export async function findChildDatabase(
  env: Env,
  pageId: string,
  matches: (title: string) => boolean
): Promise<string | null> {
  const children = (await notionFetch(env, `/blocks/${pageId}/children?page_size=100`)) as {
    results: { id: string; type: string; child_database?: { title: string } }[];
  };
  const found = children.results.find(
    (block) => block.type === "child_database" && matches(block.child_database?.title.trim() ?? "")
  );
  return found?.id ?? null;
}

/** Steps live in a database nested inside the activity page — find it and return its queryable data source id. */
export async function findChildDataSourceId(env: Env, pageId: string): Promise<string | null> {
  const databaseId = await findChildDatabase(
    env,
    pageId,
    (title) => title !== RESPONSE_TABLE_TITLE
  );
  if (!databaseId) return null;

  const database = await notionFetch(env, `/databases/${databaseId}`);
  const dataSources = (database as { data_sources: { id: string }[] }).data_sources;
  return dataSources[0]?.id ?? null;
}

export function createPage(
  env: Env,
  dataSourceId: string,
  properties: NotionProperties
): Promise<NotionPage> {
  return notionFetch(env, "/pages", {
    method: "POST",
    body: JSON.stringify({ parent: { data_source_id: dataSourceId }, properties }),
  });
}

export function updatePage(
  env: Env,
  pageId: string,
  properties: NotionProperties
): Promise<NotionPage> {
  return notionFetch(env, `/pages/${pageId}`, {
    method: "PATCH",
    body: JSON.stringify({ properties }),
  });
}

export function richText(name: string, page: NotionPage): string {
  const prop = page.properties[name] as { rich_text?: { plain_text: string }[] } | undefined;
  return (prop?.rich_text ?? []).map((t) => t.plain_text).join("");
}

export function title(name: string, page: NotionPage): string {
  const prop = page.properties[name] as { title?: { plain_text: string }[] } | undefined;
  return (prop?.title ?? []).map((t) => t.plain_text).join("");
}

export function select(name: string, page: NotionPage): string | null {
  const prop = page.properties[name] as { select?: { name: string } | null } | undefined;
  return prop?.select?.name ?? null;
}

export function checkbox(name: string, page: NotionPage): boolean {
  const prop = page.properties[name] as { checkbox?: boolean } | undefined;
  return prop?.checkbox ?? false;
}

export function numberProp(name: string, page: NotionPage): number {
  const prop = page.properties[name] as { number?: number | null } | undefined;
  return prop?.number ?? 0;
}

export function dateRange(name: string, page: NotionPage): { start: string; end: string | null } {
  const prop = page.properties[name] as
    | { date?: { start: string; end: string | null } | null }
    | undefined;
  return { start: prop?.date?.start ?? "", end: prop?.date?.end ?? null };
}

/** 신청 폼 API가 주는 기간 문자열. 시각을 정한 날은 "2026.01.11 15:00"처럼 뒤에 붙는다. */
export function formatPeriod({ start, end }: { start: string; end: string }): string {
  if (!start) return "";
  return [start, end || start]
    .map((value) => value.replaceAll("-", ".").replace("T", " "))
    .join(" ~ ");
}

/** 인스턴트/날짜 문자열을 KST(UTC+9) 기준 캘린더 날짜(YYYY-MM-DD)로 정규화한다. */
function kstDateString(value: string | Dayjs = dayjs.utc()): string {
  return dayjs.utc(value).add(9, "hour").format("YYYY-MM-DD");
}

/** 노션에서 시각까지 적었으면 KST "YYYY-MM-DDTHH:mm", 날짜만 적었으면 "YYYY-MM-DD". */
function kstDateTimeString(value: string): string {
  if (!value.includes("T")) return value;
  return dayjs.utc(value).add(9, "hour").format("YYYY-MM-DDTHH:mm");
}

/**
 * 신청을 받는 기간. 시각을 적은 날은 그 시각에, 날짜만 적은 날은 그날 0시에 열고 밤 12시에 닫는다.
 * 노션은 시작과 종료에 시각을 함께 넣게 하므로, 0시에 시작하면 날짜만 적은 것과 같게 본다.
 */
export function applyPeriod(page: NotionPage): { start: string; end: string } {
  const range = dateRange("신청기간", page);
  const start = kstDateTimeString(range.start).replace(/T00:00$/, "");
  return { start, end: range.end ? kstDateTimeString(range.end) : start.slice(0, 10) };
}

/** 신청기간이 남았어도 운영진이 상태를 마감으로 바꿨으면 신청을 받지 않는다. */
export function isClosedByHand(page: NotionPage): boolean {
  return select("상태", page) === "마감";
}

/** 지금 신청을 받는지 KST 기준으로 검사한다. 상태가 마감이면 기간과 상관없이 닫는다. 기간이 없으면 막지 않고, 종료일이 없으면 시작만 본다. */
export function applyStatus(
  page: NotionPage,
  instant: string | Dayjs = dayjs.utc()
): "before" | "open" | "closed" {
  if (isClosedByHand(page)) return "closed";
  const { start, end } = applyPeriod(page);
  if (!start) return "open";
  const now = dayjs.utc(instant).add(9, "hour").format("YYYY-MM-DDTHH:mm");
  const today = now.slice(0, 10);
  if (start.includes("T") ? now < start : today < start) return "before";
  if (!dateRange("신청기간", page).end) return "open";
  return (end.includes("T") ? now < end : today <= end) ? "open" : "closed";
}

const RICH_TEXT_CHUNK_SIZE = 2000;
const RICH_TEXT_MAX_ITEMS = 100;

/** Notion rich_text 속성은 항목당 2000자, 배열 최대 100개 제한이 있다 — 길면 나눠 담고, 그래도 넘치면 null. */
export function toRichText(content: string): { text: { content: string } }[] | null {
  const chunks: string[] = [];
  for (let i = 0; i < content.length; i += RICH_TEXT_CHUNK_SIZE) {
    chunks.push(content.slice(i, i + RICH_TEXT_CHUNK_SIZE));
  }
  if (chunks.length > RICH_TEXT_MAX_ITEMS) return null;
  return chunks.map((text) => ({ text: { content: text } }));
}

/** Notion date 프로퍼티는 시간까지 포함할 수 있다. KST 날짜만 남긴 YYYY-MM-DD로 자른다. */
export function dateOnly(value: string): string {
  return kstDateTimeString(value).slice(0, 10);
}

/** files & media 프로퍼티의 첫 번째 파일 URL. Notion에 업로드된 파일의 URL은 약 1시간 후 만료된다. */
export function filesUrl(name: string, page: NotionPage): string {
  const prop = page.properties[name] as
    | { files?: { file?: { url: string }; external?: { url: string } }[] }
    | undefined;
  const first = prop?.files?.[0];
  return first?.file?.url ?? first?.external?.url ?? "";
}

/** Returns today's calendar date in KST (UTC+9) as YYYY-MM-DD, regardless of server-local timezone. */
export function todayKstDateString(): string {
  return kstDateString();
}

const PAGE_ID_PATTERN = /^[0-9a-f]{32}$/;

/** 하이픈이 있든 없든 노션 페이지 ID면 32자리로 맞춰 돌려주고, 아니면 null. */
export function toPageId(value: string): string | null {
  const id = value.replaceAll("-", "").toLowerCase();
  return PAGE_ID_PATTERN.test(id) ? id : null;
}

/** 주소에 쓸 이름. 노션에서 slug를 비워 두면 페이지 ID로 대신한다. */
export function activitySlug(page: NotionPage): string {
  return richText("slug", page).trim() || page.id.replaceAll("-", "");
}

/**
 * 활동 DB에 있는 페이지만 ID로 찾는다. 초안도 돌려주므로 공개할 곳에서는 상태를 따로 확인한다.
 * 같은 노션 토큰으로 읽을 수 있는 응답·가입 페이지가 새지 않도록 어느 DB의 페이지인지 확인한다.
 */
export async function findActivityById(env: Env, id: string): Promise<NotionPage | null> {
  const pageId = toPageId(id);
  if (!pageId) return null;

  let page: NotionPage & {
    parent?: { data_source_id?: string };
    in_trash?: boolean;
  };
  try {
    page = await notionFetch(env, `/pages/${pageId}`);
  } catch (error) {
    if (error instanceof NotionApiError && error.status === 404) return null;
    throw error;
  }

  const parentId = toPageId(page.parent?.data_source_id ?? "");
  if (!parentId || parentId !== toPageId(env.NOTION_ACTIVITY_DATA_SOURCE_ID)) return null;
  return page.in_trash ? null : withBaseNames(page);
}

/** 사이트에 보일 활동. 노션에서 줄을 막 추가하면 상태가 비어 있으므로 빈칸도 초안으로 본다. */
export const PUBLISHED_FILTER = {
  and: [
    { property: "상태", select: { is_not_empty: true } },
    { property: "상태", select: { does_not_equal: "초안" } },
  ],
};

export function isPublished(page: NotionPage): boolean {
  const status = select("상태", page);
  return status !== null && status !== "초안";
}

/** 신청이 끝난 활동까지 찾는다. 초안은 돌려주지 않는다. */
export async function findPublishedActivity(env: Env, slug: string): Promise<NotionPage | null> {
  const { results } = await queryDataSource(env, env.NOTION_ACTIVITY_DATA_SOURCE_ID, {
    filter: {
      and: [{ property: "slug", rich_text: { equals: slug } }, PUBLISHED_FILTER],
    },
  });
  if (results[0]) return results[0];

  const page = await findActivityById(env, slug);
  return page && isPublished(page) ? page : null;
}

export async function findActivityBySlug(env: Env, slug: string): Promise<NotionPage | null> {
  const activity = await findPublishedActivity(env, slug);
  if (!activity) return null;

  const applyEnd = dateRange("신청기간", activity).end;
  if (applyEnd && dateOnly(applyEnd) < todayKstDateString()) {
    return null;
  }
  return activity;
}
