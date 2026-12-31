import { applyFormPath, ROUTES } from "@/shared/config";

export type NavItemId = "introduce" | "activities" | "members" | "join" | "contact";

export type NavItem = {
  id: NavItemId;
  label: string;
  to: string;
  /** 가장 중요한 행동. 채운 버튼으로 구분한다. */
  primary?: boolean;
};

export const NAV_ITEMS: NavItem[] = [
  { id: "introduce", label: "소개", to: ROUTES.INTRODUCE },
  { id: "activities", label: "활동", to: ROUTES.ACTIVITIES },
  { id: "members", label: "임원진", to: ROUTES.MEMBERS },
  { id: "contact", label: "문의", to: ROUTES.CONTACT },
  { id: "join", label: "가입", to: ROUTES.REGISTER, primary: true },
];

export function resolveActiveItem(pathname: string): NavItemId | null {
  // 활동 상세는 주소가 신청(/apply)으로 시작하지만 활동 메뉴에 속한다.
  if (pathname.startsWith(applyFormPath(""))) return "activities";
  const match = NAV_ITEMS.find(
    (item) => pathname === item.to || pathname.startsWith(`${item.to}/`)
  );
  return match?.id ?? null;
}
