import crycheeseburgerLogo from "@/shared/assets/partners/crycheeseburger.png";
import designsolsolLogo from "@/shared/assets/partners/designsolsol.png";
import flowLogo from "@/shared/assets/partners/flow.png";
import itSupportLogo from "@/shared/assets/partners/it-support.svg";
import monsterLogo from "@/shared/assets/partners/monster.webp";
import soongsilLogo from "@/shared/assets/partners/soongsil.svg";
import spartanLogo from "@/shared/assets/partners/spartan.svg";
import { sectionColumnClass } from "./section";

type Partner = {
  name: string;
  logo: string;
  logoWidth: number;
  href: string;
  /** 전용 로고가 없어 마크 옆에 이름을 함께 적는 곳에만 쓴다. */
  wordmark?: string;
};

const PARTNERS: Partner[] = [
  {
    name: "숭실대학교 스파르탄AI교육원",
    logo: spartanLogo,
    logoWidth: 180,
    href: "https://spartan.ssu.ac.kr/",
  },
  {
    name: "숭실대학교 교수학습혁신센터",
    logo: soongsilLogo,
    logoWidth: 58,
    wordmark: "교수학습혁신센터",
    href: "https://ctl.ssu.ac.kr/",
  },
  {
    name: "숭실대학교 IT지원위원회",
    logo: itSupportLogo,
    logoWidth: 38,
    href: "https://ssu-it-landing.vercel.app/",
  },
  {
    name: "디자인솔솔",
    logo: designsolsolLogo,
    logoWidth: 44,
    href: "https://www.instagram.com/designsolsol/",
  },
  { name: "FLOW", logo: flowLogo, logoWidth: 80, href: "https://flow.team/ko" },
  {
    name: "크라이치즈버거",
    logo: crycheeseburgerLogo,
    logoWidth: 44,
    href: "https://www.crycheeseburger.com/",
  },
  {
    name: "Monster Energy",
    logo: monsterLogo,
    logoWidth: 34,
    href: "https://www.monsterenergy.com/ko-kr/",
  },
];

/** 읽고 지나가는 참고 정보라서 제목을 작게 둔다. */
export function PartnersSection() {
  return (
    <section className="bg-surface-white pb-20 lg:pb-28" aria-label="파트너">
      <div className={sectionColumnClass}>
        <div className="flex flex-col gap-8 border-gray-200 border-t pt-8 lg:flex-row lg:items-center lg:justify-between lg:pt-10">
          <h2 className="font-medium text-body1 text-gray-700">게임웍스와 함께하는 분들</h2>

          <ul className="flex flex-wrap items-center gap-x-8 gap-y-6 lg:gap-x-7">
            {PARTNERS.map((partner) => (
              <li key={partner.name}>
                <a
                  href={partner.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 items-center gap-2 transition-opacity hover:opacity-70"
                >
                  <img
                    src={partner.logo}
                    alt={partner.name}
                    loading="lazy"
                    style={{ width: partner.logoWidth }}
                    className="h-auto max-w-full"
                  />
                  {partner.wordmark ? (
                    <span
                      aria-hidden
                      className="whitespace-nowrap font-bold text-[#444] text-base leading-none"
                    >
                      {partner.wordmark}
                    </span>
                  ) : null}
                  <span className="sr-only">새 탭에서 열려요</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
