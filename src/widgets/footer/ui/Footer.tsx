import { Link } from "react-router-dom";
import { useSiteSettings } from "@/entities/site-setting";
import { IconDiscord, IconGithub, IconInstagram, IconLogoMark, IconMail } from "@/shared/assets";
import { ROUTES, SOCIAL_CHANNELS } from "@/shared/config";
import { useHydrated } from "@/shared/lib";
import type { SocialLink } from "./Footer.types";

const PAGE_LINKS = [
  { label: "소개", to: ROUTES.INTRODUCE },
  { label: "활동", to: ROUTES.ACTIVITIES },
  { label: "임원진", to: ROUTES.MEMBERS },
  { label: "문의", to: ROUTES.CONTACT },
  { label: "가입", to: ROUTES.REGISTER },
];

const SOCIAL_LINKS: SocialLink[] = [
  { ...SOCIAL_CHANNELS.instagram, icon: IconInstagram },
  { ...SOCIAL_CHANNELS.discord, icon: IconDiscord },
  { ...SOCIAL_CHANNELS.github, icon: IconGithub },
];

/**
 * 어디인지 → 어디로 갈 수 있는지 → 어떻게 연락하는지 순서로 읽힌다.
 * 바로 위에 가입 버튼이 있는 페이지가 많아서, 여기서는 채운 버튼을 쓰지 않는다.
 */
export default function Footer() {
  const { data: settings } = useSiteSettings();
  const hydrated = useHydrated();
  const links: SocialLink[] = [
    ...SOCIAL_LINKS,
    {
      name: "이메일",
      // 이메일을 아직 모르면 문의 페이지로 보낸다.
      href: settings?.contactEmail ? `mailto:${settings.contactEmail}` : ROUTES.CONTACT,
      icon: IconMail,
    },
  ];

  return (
    <footer className="w-full border-gray-200 border-t bg-surface-white text-primary-950">
      <div className="mx-auto max-w-268 px-6 pt-12 pb-8 lg:pt-16 lg:pb-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <Link
              to={ROUTES.HOME}
              aria-label="GAMEWORKS 홈"
              className="inline-flex h-11 items-center font-bold text-[26px] leading-none lg:text-3xl"
            >
              <IconLogoMark aria-hidden className="size-5.75 lg:size-6.5" />
              <span aria-hidden>AMEWORKS</span>
            </Link>
            <p className="mt-1 text-body1 text-gray-700">숭실대학교 글로벌미디어학부 학술 소모임</p>
          </div>

          <nav aria-label="바닥글 메뉴" className="-mx-3 flex flex-wrap md:mr-[-0.75rem] md:ml-0">
            {PAGE_LINKS.map(({ label, to }) => (
              <Link
                key={to}
                to={to}
                className="flex h-11 items-center px-3 font-medium text-body1 transition-colors hover:text-primary-600"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-10 flex flex-col-reverse gap-4 md:flex-row md:items-center md:justify-between lg:mt-16">
          <div className="flex flex-wrap items-center gap-x-4 text-body2 text-gray-700">
            {/* 해가 바뀌면 빌드할 때 적힌 연도와 달라지므로, 이어받은 뒤에 한 번 새로 그린다. */}
            <p key={String(hydrated)} suppressHydrationWarning>
              © {new Date().getFullYear()} GAMEWORKS
            </p>
            <Link
              to={ROUTES.PRIVACY}
              className="flex h-11 items-center transition-colors hover:text-primary-950"
            >
              개인정보처리방침
            </Link>
          </div>

          <ul className="-mx-3 flex">
            {links.map(({ name, href, icon: Icon }) => (
              <li key={name}>
                <a
                  href={href}
                  aria-label={name}
                  className="flex size-11 items-center justify-center text-gray-700 transition-colors hover:text-primary-600"
                >
                  <Icon aria-hidden className="size-5.5" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
