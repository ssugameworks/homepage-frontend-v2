import { type NotionPage, richText, title } from "./notion";

export type SiteSettings = {
  /** 하나라도 비었거나 잘못되면 null. 틀린 계좌로 돈을 보내게 하느니 보여 주지 않는다. */
  payment: { amount: number; bank: string; accountNumber: string; accountHolder: string } | null;
  contactEmail: string | null;
  /** 가입 대상. department는 글로벌미디어학부, college는 IT대학 학생만 받는다. */
  membership: "all" | "college" | "department";
};

/** "20,000원", "20000" 모두 받는다. */
function parseAmount(value: string): number | null {
  const digits = value.replace(/[,\s원]/g, "");
  const amount = /^\d+$/.test(digits) ? Number(digits) : 0;
  return amount > 0 ? amount : null;
}

function parseAccountNumber(value: string): string | null {
  const digits = value.replaceAll("-", "");
  return /^\d{10,16}$/.test(digits) ? value : null;
}

/** "글미", "아대", "전체"로 적는다. 정식 이름도 받고, 비었거나 다른 말이면 전체로 본다. */
function parseMembership(value: string): SiteSettings["membership"] {
  const text = value.replace(/\s/g, "");
  // "IT대학 글로벌미디어학부"처럼 둘 다 적으면 더 좁은 쪽으로 읽는다.
  if (/글미|글로벌미디어/.test(text)) return "department";
  if (/아대|아이티대|IT대/i.test(text)) return "college";
  return "all";
}

/** 노션 "사이트 설정" 표를 읽는다. 같은 항목이 두 줄이면 어느 쪽이 맞는지 알 수 없으므로 없는 것으로 본다. */
export function toSiteSettings(rows: NotionPage[]): SiteSettings {
  const findValue = (name: string): string => {
    const matches = rows.filter((row) => title("항목", row).trim() === name);
    return matches.length === 1 && matches[0] ? richText("값", matches[0]).trim() : "";
  };

  const amount = parseAmount(findValue("회비"));
  const bank = findValue("은행");
  const accountNumber = parseAccountNumber(findValue("계좌번호"));
  const accountHolder = findValue("예금주");
  const email = findValue("문의 이메일");

  return {
    payment:
      amount && bank && accountNumber && accountHolder
        ? { amount, bank, accountNumber, accountHolder }
        : null,
    contactEmail: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null,
    membership: parseMembership(findValue("가입 대상")),
  };
}
