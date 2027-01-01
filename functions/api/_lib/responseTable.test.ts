import { afterEach, describe, expect, it, vi } from "vitest";
import type { ActivityFieldSpec } from "./activityForm";
import { type Env, findChildDataSourceId } from "./notion";
import { columnNames, saveToResponseTable, toReadableAnswers } from "./responseTable";

const FIELDS: ActivityFieldSpec[] = [
  { id: "a", label: "분야", kind: "single_choice", required: true, options: ["PM", "HR"] },
  { id: "b", label: "요일", kind: "multi_choice", required: true, options: ["월", "화"] },
  { id: "c", label: "이유", kind: "long_text", required: false },
];
const ANSWERS = { a: "PM", b: ["월", "화"], c: "궁금해서요" };
const APPLICANT = { studentId: "00000001", name: "예시", appliedOn: "2027-01-01" };

type Columns = Record<string, { id: string; type: string }>;
type Call = { method: string; path: string; body: Record<string, never> };

/** 질문 DB와 신청 결과 표가 있는 활동 페이지를 흉내 낸다. */
function fakeNotion({ columns = null as Columns | null, rows = [] as string[], fail = "" } = {}) {
  let table = columns;
  const calls: Call[] = [];
  const toColumns = (schema: Record<string, object>): Columns =>
    Object.fromEntries(
      Object.entries(schema).map(([name, value]) => [
        name,
        { id: `id-${name}`, type: Object.keys(value)[0] ?? "" },
      ])
    );

  vi.spyOn(globalThis, "fetch").mockImplementation((async (input: string, init?: RequestInit) => {
    const path = input.replace("https://api.notion.com/v1", "");
    const method = init?.method ?? "GET";
    const body = init?.body ? JSON.parse(String(init.body)) : {};
    if (method !== "GET") calls.push({ method, path, body });
    const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status });

    if (fail && path === fail) return json({}, 400);
    if (path.startsWith("/blocks/")) {
      const result = {
        id: "table",
        type: "child_database",
        child_database: { title: "신청 결과" },
      };
      const steps = { id: "steps", type: "child_database", child_database: { title: "스텝 정의" } };
      return json({ results: [...(table ? [result] : []), steps] });
    }
    if (path.startsWith("/views?")) return json({ results: [{ id: "default" }] });
    if (path === "/databases") {
      table = toColumns(body.initial_data_source.properties);
      return json({ id: "table" });
    }
    if (path.startsWith("/databases/")) {
      return json({ data_sources: [{ id: `${path.split("/")[2]}-rows` }] });
    }
    if (path.endsWith("/query"))
      return json({ results: rows.map((id) => ({ id, properties: {} })) });
    if (path.startsWith("/data_sources/")) {
      if (method === "PATCH") table = { ...table, ...toColumns(body.properties) };
      return json({ properties: table });
    }
    return json({ id: "page", properties: {} });
  }) as typeof fetch);
  return calls;
}

async function save(fields = FIELDS, answers: Record<string, unknown> = ANSWERS) {
  const pending: Promise<unknown>[] = [];
  await saveToResponseTable({} as Env, "activity", fields, APPLICANT, answers, (promise) => {
    pending.push(promise);
  });
  await Promise.all(pending);
}

const BASE: Columns = {
  학번: { id: "1", type: "title" },
  이름: { id: "2", type: "rich_text" },
  신청일: { id: "3", type: "date" },
  검토상태: { id: "4", type: "select" },
};
const ALL: Columns = {
  ...BASE,
  분야: { id: "5", type: "select" },
  요일: { id: "6", type: "multi_select" },
  이유: { id: "7", type: "rich_text" },
};

afterEach(() => vi.restoreAllMocks());

describe("saveToResponseTable", () => {
  it("표가 없으면 질문마다 칸이 있는 표를 만들고 고르는 질문과 날짜에 차트를 붙인다", async () => {
    const calls = fakeNotion();
    await save();

    const charts = calls.filter((call) => call.path === "/views");
    expect(charts.map((call) => call.body)).toMatchObject([
      { name: "분야", configuration: { chart_type: "donut", x_axis: { property_id: "id-분야" } } },
      { name: "요일", configuration: { chart_type: "bar", x_axis: { type: "multi_select" } } },
      { name: "날짜별 신청", configuration: { chart_type: "column", x_axis: { group_by: "day" } } },
    ]);
    const layout = calls.find((call) => call.path === "/views/default")?.body as unknown as {
      configuration: { properties: { property_id: string }[] };
    };
    expect(layout.configuration.properties.map((item) => item.property_id)).toEqual(
      ["학번", "이름", "분야", "요일", "이유", "신청일", "검토상태"].map((name) => `id-${name}`)
    );
    expect(calls.find((call) => call.path === "/pages")?.body).toMatchObject({
      parent: { data_source_id: "table-rows" },
      properties: {
        학번: { title: [{ text: { content: "00000001" } }] },
        이름: { rich_text: [{ text: { content: "예시" } }] },
        신청일: { date: { start: "2027-01-01" } },
        분야: { select: { name: "PM" } },
        요일: { multi_select: [{ name: "월" }, { name: "화" }] },
        이유: { rich_text: [{ text: { content: "궁금해서요" } }] },
      },
    });
  });

  it("차트를 만들지 못해도 신청은 저장한다", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const calls = fakeNotion({ fail: "/views" });
    await save();
    expect(calls.some((call) => call.path === "/pages")).toBe(true);
  });

  it("같은 학번이 다시 내면 그 줄을 고치고, 비운 답은 지운다", async () => {
    const calls = fakeNotion({ columns: ALL, rows: ["row"] });
    await save(FIELDS, { a: "HR", b: ["화"] });
    expect(calls.filter((call) => !call.path.endsWith("/query"))).toMatchObject([
      {
        method: "PATCH",
        path: "/pages/row",
        body: { properties: { 분야: { select: { name: "HR" } }, 이유: { rich_text: [] } } },
      },
    ]);
  });

  it("나중에 더한 질문은 칸을 추가한다", async () => {
    const { 이유: _, ...columns } = ALL;
    const calls = fakeNotion({ columns });
    await save();
    expect(calls[0]).toMatchObject({
      method: "PATCH",
      path: "/data_sources/table-rows",
      body: { properties: { 이유: { rich_text: {} } } },
    });
  });

  it("적을 수 없는 칸으로 바뀌었으면 공용 응답 DB에 남기도록 실패한다", async () => {
    fakeNotion({ columns: { ...ALL, 이유: { id: "7", type: "number" } } });
    await expect(save()).rejects.toThrow("number");
  });
});

describe("findChildDataSourceId", () => {
  it("신청 결과 표가 앞에 있어도 질문 DB를 찾는다", async () => {
    fakeNotion({ columns: ALL });
    expect(await findChildDataSourceId({} as Env, "activity")).toBe("steps-rows");
  });
});

describe("columnNames", () => {
  it("기본 칸이나 다른 질문과 이름이 겹치면 번호를 붙인다", () => {
    const fields = ["이름", "이유", "이유"].map((label, index) => ({
      id: String(index),
      label,
      kind: "short_text" as const,
      required: true,
    }));
    expect([...columnNames(fields).values()]).toEqual(["이름 2", "이유", "이유 2"]);
  });
});

describe("toReadableAnswers", () => {
  it("질문 아래에 답을 적고 답하지 않은 질문은 뺀다", () => {
    expect(toReadableAnswers(FIELDS, { a: "PM", b: ["월", "화"] })).toBe(
      "분야\nPM\n\n요일\n월, 화"
    );
  });
});
