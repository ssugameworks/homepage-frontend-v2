import { describe, expect, it } from "vitest";
import { NOT_FOUND_META, PAGE_META, pageMetaFor } from "./pageMeta";

describe("pageMetaFor", () => {
  it("주소에 맞는 제목을 찾고 끝의 /는 무시한다", () => {
    expect(pageMetaFor("/")).toBe(PAGE_META["/"]);
    expect(pageMetaFor("/members/")).toBe(PAGE_META["/members"]);
  });

  it("활동 신청과 미리보기는 검색에서 뺀다", () => {
    expect(pageMetaFor("/apply/test").noindex).toBe(true);
    expect(pageMetaFor("/preview/abc").noindex).toBe(true);
  });

  it("없는 주소는 찾을 수 없다고 알린다", () => {
    expect(pageMetaFor("/apply")).toBe(NOT_FOUND_META);
    expect(pageMetaFor("/introduce/more")).toBe(NOT_FOUND_META);
  });
});
