import { afterEach, describe, expect, it, vi } from "vitest";
import { onRequestGet } from "../preview/[id]";
import type { ActivityProblem } from "./activityProblems";
import { type Env, findActivityBySlug, type NotionPage, queryDataSource } from "./notion";

const ACTIVITY_DB = "11111111-1111-1111-1111-111111111111";
const REGISTER_DB = "22222222-2222-2222-2222-222222222222";
const PAGE_ID = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
const SHORT_ID = PAGE_ID.replaceAll("-", "");

const text = (value: string) => ({ rich_text: [{ plain_text: value }] });
const heading = (value: string) => ({ title: [{ plain_text: value }] });

function page(properties: NotionPage["properties"] = {}, parent = ACTIVITY_DB) {
  return {
    id: PAGE_ID,
    parent: { type: "data_source_id", data_source_id: parent },
    properties: {
      활동명: heading("커피챗"),
      상태: { select: { name: "초안" } },
      신청기간: { date: { start: "2999-01-01", end: "2999-01-10" } },
      ...properties,
    },
  };
}

function setup({
  activity = page() as unknown,
  rows = [] as unknown[],
  sameSlug = [] as unknown[],
} = {}) {
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
  vi.spyOn(globalThis, "fetch").mockImplementation((async (input: string) => {
    if (input.endsWith(`/pages/${SHORT_ID}`)) {
      return activity ? json(activity) : json({}, 404);
    }
    if (input.includes("/blocks/")) {
      return json({ results: [{ id: "questions", type: "child_database" }] });
    }
    if (input.includes("/databases/")) return json({ data_sources: [{ id: "rows" }] });
    if (input.includes("/data_sources/rows/")) return json({ results: rows });
    return json({ results: sameSlug });
  }) as typeof fetch);
  return { NOTION_ACTIVITY_DATA_SOURCE_ID: ACTIVITY_DB } as unknown as Env;
}

const preview = (env: Env, id = SHORT_ID) =>
  onRequestGet({ env, params: { id }, request: new Request("https://example.com") });

/** 질문에서 찾은 문제만. 활동 칸의 문제에는 order가 없다. */
async function questionProblems(rows: unknown[]) {
  const body = (await (await preview(setup({ rows }))).json()) as { problems: ActivityProblem[] };
  return body.problems.filter((item) => item.order !== undefined);
}

const locate = ({ order, title, column, value }: ActivityProblem) =>
  `${order}번 ${title} | ${column}: ${value}`;

afterEach(() => vi.restoreAllMocks());

describe("활동 미리보기", () => {
  it("초안을 보여 주고 slug가 비어 있으면 페이지 ID를 쓴다", async () => {
    const response = await preview(setup());
    const body = await response.json();
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(body).toMatchObject({ isDraft: true, activity: { title: "커피챗", slug: SHORT_ID } });
  });

  it("활동 DB가 아닌 페이지는 보여 주지 않는다", async () => {
    expect((await preview(setup({ activity: page({}, REGISTER_DB) }))).status).toBe(404);
  });

  it("없는 페이지와 잘못된 ID는 404다", async () => {
    expect((await preview(setup({ activity: null }))).status).toBe(404);
    expect((await preview(setup(), "hello"))?.status).toBe(404);
  });

  it("잘못 적은 질문을 알리고 신청서에 나올 질문만 보여 준다", async () => {
    const rows = [
      { id: "a", properties: { 라벨: heading("날짜"), 타입: { select: { name: "date" } } } },
      {
        id: "b",
        properties: { 라벨: heading("분반"), 타입: { select: { name: "single_choice" } } },
      },
      { id: "c", properties: { 라벨: heading("동기"), 타입: { select: { name: "long_text" } } } },
    ];
    const body = (await (await preview(setup({ rows }))).json()) as {
      fields: { label: string }[];
      problems: ActivityProblem[];
    };
    expect(body.fields.map((field) => field.label)).toEqual(["동기"]);
    const errors = body.problems.filter((item) => item.level === "error");
    expect(errors.map(locate)).toEqual(["1번 날짜 | 타입: date", "2번 분반 | 옵션: "]);
  });

  it("옵션, 글자수, 순서를 잘못 적은 질문을 알린다", async () => {
    const row = (순서: number | null, label: string, type: string, rest = {}) => ({
      id: label,
      properties: {
        라벨: heading(label),
        타입: { select: { name: type } },
        순서: { number: 순서 },
        ...rest,
      },
    });
    const rows = [
      row(1, "분야", "하나 선택", { 옵션: text("기획/디자인") }),
      row(2, "요일", "여러 개 선택", { 옵션: text("월, 화"), 최대글자수: { number: 500 } }),
      row(2, "이유", "긴 글", { 최대글자수: { number: 3000 } }),
      row(null, "한마디", "짧은 글", { 옵션: text("가, 나") }),
    ];
    const problems = await questionProblems(rows);
    expect(problems.filter((item) => item.level === "error").map(locate)).toEqual([
      "3번 이유 | 최대글자수: 3000",
    ]);
    expect(problems.filter((item) => item.level === "warning").map(locate)).toEqual([
      "1번 분야 | 옵션: 기획/디자인",
      "2번 요일 | 최대글자수: 500",
      "3번 이유 | 순서: 2",
      "4번 한마디 | 순서: ",
      "4번 한마디 | 옵션: 가, 나",
    ]);
  });

  it("빈 줄과 같은 라벨을 알린다", async () => {
    const field = (id: string) => ({
      id,
      properties: {
        라벨: heading("이유"),
        타입: { select: { name: "긴 글" } },
        순서: { number: 1 },
      },
    });
    const rows = [field("a"), { ...field("b") }, { id: "c", properties: {} }];
    expect((await questionProblems(rows)).map(locate)).toEqual([
      "2번 이유 | 라벨: 이유",
      "2번 이유 | 순서: 1",
      "3번  | 라벨: ",
    ]);
  });

  it("뜻대로 열리지 않을 날짜를 알린다", async () => {
    const problemsOf = async (properties: NotionPage["properties"]) =>
      JSON.stringify(await (await preview(setup({ activity: page(properties) }))).json());
    const midnight = { start: "2999-01-01T00:00:00+09:00", end: "2999-01-10T00:00:00+09:00" };
    expect(await problemsOf({ 신청기간: { date: midnight } })).toContain("마지막 날 0시");
    const past = { 신청기간: { date: { start: "2020-01-01", end: "2020-01-10" } } };
    expect(await problemsOf(past)).toContain("이미 지나서");
    expect(await problemsOf({ ...past, 상태: { select: { name: "마감" } } })).not.toContain(
      "이미 지나서"
    );
    const early = { 활동기간: { date: { start: "2999-01-05", end: null } } };
    expect(await problemsOf(early)).toContain("마감보다 먼저 끝나요");
    expect(await problemsOf({})).not.toMatch(/0시|이미 지나서|먼저 끝나요/);
  });

  it("앞 질문에 없는 답을 조건으로 적으면 틀린 답만 짚고 비슷한 답을 제안한다", async () => {
    const rows = [
      {
        id: "a",
        properties: {
          라벨: heading("역할"),
          타입: { select: { name: "하나 선택" } },
          옵션: text("멘토, 멘티"),
          순서: { number: 1 },
        },
      },
      {
        id: "b",
        properties: {
          라벨: heading("경력"),
          타입: { select: { name: "긴 글" } },
          순서: { number: 2 },
          "이 답일 때만": text("멘티, 맨토"),
        },
      },
    ];
    expect(await questionProblems(rows)).toEqual([
      expect.objectContaining({
        level: "error",
        pageId: "b",
        order: 2,
        column: "이 답일 때만",
        value: "멘티, 맨토",
        mark: "맨토",
        message: expect.stringContaining("혹시 “멘토”인가요?"),
      }),
    ]);
  });

  it("slug가 겹치면 알린다", async () => {
    const env = setup({
      activity: page({ slug: text("chat") }),
      sameSlug: [{ id: "other", properties: {} }],
    });
    const body = await (await preview(env)).json();
    expect(JSON.stringify(body)).toContain("다른 활동과 slug가 같아요");
  });
});

describe("findActivityBySlug", () => {
  it("공개한 활동만 페이지 ID로 찾는다", async () => {
    const open = page({ 상태: { select: { name: "공개" } } });
    expect((await findActivityBySlug(setup({ activity: open }), SHORT_ID))?.id).toBe(PAGE_ID);
    expect(await findActivityBySlug(setup(), SHORT_ID)).toBeNull();
    const blank = page({ 상태: { select: null } });
    expect(await findActivityBySlug(setup({ activity: blank }), SHORT_ID)).toBeNull();
  });
});

describe("칸 이름 뒤에 (필수), (선택)을 붙였을 때", () => {
  it("실제 이름을 찾아 다시 묻고, 코드에서 부르는 이름으로 돌려준다", async () => {
    const sent: unknown[] = [];
    vi.spyOn(globalThis, "fetch").mockImplementation((async (input: string, init?: RequestInit) => {
      if (!input.endsWith("/query")) {
        return Response.json({ properties: { "slug (필수)": {}, "장소(선택)": {}, 상태: {} } });
      }
      const body = JSON.parse(String(init?.body));
      sent.push(body.filter.and[0].property);
      if (body.filter.and[0].property !== "slug (필수)") return new Response("{}", { status: 400 });
      const properties = { "slug (필수)": text("chat"), "장소(선택)": text("정보과학관") };
      return Response.json({ results: [{ id: PAGE_ID, properties }] });
    }) as typeof fetch);

    const find = () =>
      queryDataSource({} as Env, "renamed", {
        filter: {
          and: [
            { property: "slug", rich_text: { equals: "chat" } },
            { property: "상태", select: { does_not_equal: "초안" } },
          ],
        },
      });
    const { results } = await find();
    expect(Object.keys(results[0]?.properties ?? {})).toEqual(["slug", "장소"]);

    await find();
    expect(sent).toEqual(["slug", "slug (필수)", "slug (필수)"]);
  });

  it("이름과 상관없는 400은 그대로 알린다", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation((async (input: string) =>
      input.endsWith("/query")
        ? new Response("{}", { status: 400 })
        : Response.json({ properties: {} })) as typeof fetch);
    await expect(queryDataSource({} as Env, "broken", { sorts: [] })).rejects.toThrow("400");
  });
});
