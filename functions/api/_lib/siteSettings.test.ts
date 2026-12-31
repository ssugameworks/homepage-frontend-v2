import { describe, expect, it } from "vitest";
import type { NotionPage } from "./notion";
import { toSiteSettings } from "./siteSettings";

const VALUES = {
  회비: "20,000원",
  은행: "신한은행",
  계좌번호: "000-000-000000",
  예금주: "김*임",
  "문의 이메일": "club@example.com",
};

const rows = (values: Record<string, string>): NotionPage[] =>
  Object.entries(values).map(([name, value]) => ({
    id: name,
    properties: {
      항목: { title: [{ plain_text: name }] },
      값: { rich_text: [{ plain_text: value }] },
    },
  }));

describe("사이트 설정", () => {
  it("노션 표를 화면에서 쓸 값으로 바꾼다", () => {
    expect(toSiteSettings(rows(VALUES))).toEqual({
      payment: {
        amount: 20000,
        bank: "신한은행",
        accountNumber: "000-000-000000",
        accountHolder: "김*임",
      },
      contactEmail: "club@example.com",
      membership: "all",
    });
  });

  it.each([
    ["회비", "이만원"],
    ["회비", "0"],
    ["은행", ""],
    ["계좌번호", "000-000"],
    ["예금주", " "],
  ])("%s 값이 '%s'면 계좌를 통째로 숨긴다", (name, value) => {
    const settings = toSiteSettings(rows({ ...VALUES, [name]: value }));
    expect(settings.payment).toBeNull();
    expect(settings.contactEmail).toBe("club@example.com");
  });

  it("계좌번호가 두 줄이면 고르지 않고 숨긴다", () => {
    const duplicated = [...rows(VALUES), ...rows({ 계좌번호: "111-111-111111" })];
    expect(toSiteSettings(duplicated).payment).toBeNull();
  });

  it.each([
    ["전체", "all"],
    ["", "all"],
    ["글로벌미디어학부", "department"],
    ["글로벌 미디어학부만", "department"],
    ["글미", "department"],
    ["IT대학 글로벌미디어학부", "department"],
    ["아대", "college"],
    ["IT대학", "college"],
  ])("가입 대상이 '%s'면 %s로 읽는다", (value, expected) => {
    expect(toSiteSettings(rows({ ...VALUES, "가입 대상": value })).membership).toBe(expected);
  });

  it("이메일 형식이 아니면 숨긴다", () => {
    expect(toSiteSettings(rows({ ...VALUES, "문의 이메일": "club" })).contactEmail).toBeNull();
  });
});
