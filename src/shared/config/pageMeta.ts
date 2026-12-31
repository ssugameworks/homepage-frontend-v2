import { ROUTES } from "./routes";

export const SITE_URL = "https://gameworks.pages.dev";
export const SITE_NAME = "게임웍스";

export type PageMeta = {
  title: string;
  description: string;
  /** 검색 결과에 나오지 않아야 하는 페이지. 사이트맵에서도 빠진다. */
  noindex?: boolean;
};

const HOME_META: PageMeta = {
  title: "게임웍스, 숭실대 글로벌미디어학부 학술 소모임",
  description:
    "숭실대학교 글로벌미디어학부 학술 소모임이에요. 기획, 디자인, 개발을 함께 배우고 아이디어톤과 해커톤에서 직접 만들어요.",
};

/**
 * 주소별 제목과 설명. 빌드할 때 주소마다 HTML을 따로 만들어 넣는다(vite.config.ts).
 * 카카오톡 같은 메신저는 스크립트를 실행하지 않아서, 화면에서 바꾸는 것만으로는 전해지지 않는다.
 */
export const PAGE_META: Record<string, PageMeta> = {
  [ROUTES.HOME]: HOME_META,
  [ROUTES.INTRODUCE]: {
    title: "소개 | 게임웍스",
    description: "게임웍스가 어떤 곳인지, 한 해 동안 무엇을 하고 어떻게 걸어왔는지 소개해요.",
  },
  [ROUTES.ACTIVITIES]: {
    title: "활동 | 게임웍스",
    description: "지금 신청할 수 있는 게임웍스 활동과 지난 활동을 볼 수 있어요.",
  },
  [ROUTES.MEMBERS]: {
    title: "임원진 | 게임웍스",
    description: "게임웍스를 이끄는 임원진과 역대 임원진을 소개해요.",
  },
  [ROUTES.CONTACT]: {
    title: "문의 | 게임웍스",
    description: "가입과 활동은 Instagram DM으로, 협찬과 대회, 운영 문의는 이메일로 보내 주세요.",
  },
  [ROUTES.REGISTER]: {
    title: "가입하기 | 게임웍스",
    description: "숭실대학교 글로벌미디어학부 학술 소모임 게임웍스에 가입해 보세요.",
  },
  [ROUTES.PRIVACY]: {
    title: "개인정보처리방침 | 게임웍스",
    description: "게임웍스가 개인정보를 어떻게 모으고 쓰고 지우는지 안내해요.",
  },
  "/apply": {
    title: "활동 신청 | 게임웍스",
    description: "게임웍스 활동의 내용과 일정을 보고 신청할 수 있어요.",
    noindex: true,
  },
  "/preview": {
    title: "활동 미리보기 | 게임웍스",
    description: "운영진이 활동을 올리기 전에 확인하는 페이지예요.",
    noindex: true,
  },
};

export const NOT_FOUND_META: PageMeta = {
  title: "페이지를 찾을 수 없어요 | 게임웍스",
  description: HOME_META.description,
  noindex: true,
};

/** `/apply/abc`처럼 뒤가 바뀌는 주소는 첫 칸으로 찾는다. */
export function pageMetaFor(pathname: string): PageMeta {
  const path = pathname.replace(/\/+$/, "") || ROUTES.HOME;
  const exact = PAGE_META[path];
  if (exact && path !== "/apply" && path !== "/preview") return exact;
  const [, first, second] = path.split("/");
  if (second && (first === "apply" || first === "preview")) {
    return PAGE_META[`/${first}`] ?? NOT_FOUND_META;
  }
  return NOT_FOUND_META;
}
