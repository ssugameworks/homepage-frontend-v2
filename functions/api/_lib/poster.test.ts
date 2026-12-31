import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { onRequestGet } from "../posters/[id]";
import type { Env, NotionPage } from "./notion";
import { posterUrl, warmPosters } from "./poster";

const DB = "11111111-1111-1111-1111-111111111111";
const ID = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
const file = (version: string, signature = "1") =>
  `https://prod-files-secure.s3.us-west-2.amazonaws.com/space/${version}/poster.jpg?X-Amz-Signature=${signature}`;

function page(url: string, status = "모집", parent = DB) {
  return {
    id: ID,
    parent: { data_source_id: parent },
    properties: { 포스터: { files: [{ file: { url } }] }, 상태: { select: { name: status } } },
  } as NotionPage;
}

const store = new Map<string, Response>();
const cache = {
  match: async (key: Request) => store.get(key.url)?.clone(),
  put: async (key: Request, res: Response) => void store.set(key.url, res),
} as unknown as Cache;

function mockFetch(activity: NotionPage, type = "image/jpeg") {
  return vi
    .spyOn(globalThis, "fetch")
    .mockImplementation((async (input: string) =>
      input.includes("api.notion.com")
        ? new Response(JSON.stringify(activity))
        : new Response("그림", { headers: { "Content-Type": type } })) as typeof fetch);
}

async function get(version: string) {
  const pending: Promise<unknown>[] = [];
  const res = await onRequestGet({
    params: { id: ID },
    env: { NOTION_ACTIVITY_DATA_SOURCE_ID: DB } as Env,
    request: new Request(`https://example.com/api/posters/${ID}?v=${version}`),
    waitUntil: (promise) => void pending.push(promise),
  });
  await Promise.all(pending);
  return res;
}

const originalCaches = globalThis.caches;

beforeEach(() => {
  store.clear();
  Object.defineProperty(globalThis, "caches", { value: { default: cache }, configurable: true });
});
afterEach(() => {
  vi.restoreAllMocks();
  Object.defineProperty(globalThis, "caches", { value: originalCaches, configurable: true });
});

describe("posterUrl", () => {
  it("노션 서명이 바뀌어도 주소가 같고, 파일이 바뀌면 달라진다", () => {
    expect(posterUrl(page(file("v1", "1")))).toBe(posterUrl(page(file("v1", "2"))));
    expect(posterUrl(page(file("v1")))).not.toBe(posterUrl(page(file("v2"))));
  });

  it("초안과 외부 링크는 원래 주소를 쓴다", () => {
    expect(posterUrl(page(file("v1"), "초안"))).toBe(file("v1"));
    expect(posterUrl(page("https://example.com/a/b.jpg"))).toBe("https://example.com/a/b.jpg");
  });
});

describe("GET /api/posters/:id", () => {
  it("한 번 받은 포스터는 노션에 다시 묻지 않는다", async () => {
    const fetchMock = mockFetch(page(file("v1")));
    const first = await get("v1");
    expect(first.headers.get("Cache-Control")).toContain("immutable");
    const calls = fetchMock.mock.calls.length;
    expect(await (await get("v1")).text()).toBe("그림");
    expect(fetchMock.mock.calls.length).toBe(calls);
  });

  it("목록에서 미리 저장한 포스터를 그대로 쓴다", async () => {
    const fetchMock = mockFetch(page(file("v1")));
    await warmPosters(cache, [page(file("v1"))]);
    expect((await get("v1")).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("초안과 다른 DB의 페이지는 보여 주지 않는다", async () => {
    mockFetch(page(file("v1"), "초안"));
    expect((await get("v1")).status).toBe(404);
    vi.restoreAllMocks();
    mockFetch(page(file("v1"), "모집", "22222222-2222-2222-2222-222222222222"));
    expect((await get("v1")).status).toBe(404);
  });

  it("파일이 바뀌었거나 허용한 이미지가 아니면 저장하지 않고 원래 주소로 보낸다", async () => {
    mockFetch(page(file("v2")));
    expect((await get("v1")).headers.get("Location")).toBe(file("v2"));
    vi.restoreAllMocks();
    mockFetch(page(file("v1")), "image/svg+xml");
    expect((await get("v1")).status).toBe(302);
    expect(store.size).toBe(0);
  });
});
