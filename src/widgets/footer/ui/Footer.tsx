import { Link } from "react-router-dom";
import { IconChatFill, IconDiscord, IconGithub, IconInstagram, IconMail } from "@/shared/assets";
import { CONTACT_LINKS, ROUTES } from "@/shared/config";
import type { SocialLink } from "./Footer.types";

const SOCIAL_LINKS: SocialLink[] = [
  { ...CONTACT_LINKS.github, icon: IconGithub },
  { ...CONTACT_LINKS.mail, icon: IconMail },
  { ...CONTACT_LINKS.discord, icon: IconDiscord },
  { ...CONTACT_LINKS.instagram, icon: IconInstagram },
];

export default function Footer() {
  return (
    <footer className="flex w-full flex-col items-center justify-center border-gray-200 border-t bg-surface-white px-6 text-primary-950 py-5 md:h-62.5 md:px-12.5 md:py-7.5">
      <div className="flex w-full flex-col items-start gap-4">
        <div className="flex w-full flex-col items-start gap-7.5 md:flex-row md:items-center md:justify-between">
          <div className="flex w-full flex-col items-start gap-2.5 md:w-93.75">
            <p className="w-full text-body1 font-light leading-normal tracking-dense md:text-subheading md:tracking-dense">
              글로벌미디어학부 대표 학술 소모임
            </p>
            <p className="w-full text-2xl font-bold text-primary-700 leading-normal md:text-heading1">
              GAMEWORKS
            </p>
          </div>

          <div className="flex w-full flex-col items-start gap-4 md:w-70.5 md:items-end">
            <Link
              to={ROUTES.CONTACT}
              className="order-2 inline-flex shrink-0 items-center justify-center gap-2.5 rounded-full bg-primary-600 px-5 text-white transition-colors hover:bg-primary-700 py-2.5 text-body1 font-medium tracking-dense md:order-1 md:text-subheading md:tracking-dense"
            >
              <IconChatFill aria-hidden className="size-4" />
              문의하기
            </Link>

            <div className="order-1 flex items-center gap-6 md:order-2 md:w-auto md:gap-4">
              {SOCIAL_LINKS.map((link) => {
                const Icon = link.icon;
                return (
                  <a
                    key={link.name}
                    href={link.href}
                    aria-label={link.name}
                    className="flex size-6 shrink-0 items-center justify-center md:size-8"
                  >
                    <Icon
                      aria-hidden
                      className="size-full text-primary-700 transition-colors hover:text-primary-600"
                    />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <div className="h-px w-full bg-gray-200" />

        <div className="w-full text-center text-body2 leading-normal tracking-dense text-text-tertiary">
          <p>© 2026 GAMEWORKS, All rights reserved.</p>
          <p>26년의 역사를 이어온 종합 학술 소모임, GAMEWORKS</p>
          <Link to={ROUTES.PRIVACY} className="underline underline-offset-2">
            개인정보처리방침
          </Link>
        </div>
      </div>
    </footer>
  );
}
