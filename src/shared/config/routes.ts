export const ROUTES = {
  HOME: "/",
  INTRODUCE: "/introduce",
  ACTIVITIES: "/activities",
  MEMBERS: "/members",
  REGISTER: "/register",
  APPLY_FORM: "/apply/:slug",
  /** 운영진용. 메뉴에는 넣지 않고 노션에서 링크로 들어온다. */
  ACTIVITY_PREVIEW: "/preview/:id",
  CONTACT: "/contact",
  PRIVACY: "/privacy",
} as const;

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];

export function applyFormPath(slug: string) {
  return `/apply/${slug}`;
}
