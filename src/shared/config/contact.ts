/** 문의 이메일은 해마다 바뀌어 노션 "사이트 설정"에서 읽는다. */
export const SOCIAL_CHANNELS = {
  instagram: { name: "Instagram", href: "https://www.instagram.com/gameworks_official/" },
  discord: { name: "Discord", href: "https://discord.com/invite/V5AGH3pdhF" },
  github: { name: "GitHub", href: "https://github.com/ssugameworks" },
} as const;

/** 누르면 게임웍스 계정과의 대화창이 바로 열린다. */
export const INSTAGRAM_DM = {
  handle: "gameworks_official",
  href: "https://ig.me/m/gameworks_official",
} as const;
