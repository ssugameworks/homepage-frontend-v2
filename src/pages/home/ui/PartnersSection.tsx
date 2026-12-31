import crycheeseburgerLogo from "@/shared/assets/partners/crycheeseburger.png";
import flowLogo from "@/shared/assets/partners/flow.png";
import itSupportLogo from "@/shared/assets/partners/it-support.svg";
import monsterLogo from "@/shared/assets/partners/monster.png";
import spartanLogo from "@/shared/assets/partners/spartan.svg";
import { sectionColumnClass } from "./section";

const PARTNERS = [
  {
    name: "숭실대학교 스파르탄AI교육원",
    logo: spartanLogo,
    logoWidth: 180,
    href: "https://spartan.ssu.ac.kr/",
  },
  {
    name: "숭실대학교 IT지원위원회",
    logo: itSupportLogo,
    logoWidth: 38,
    href: "https://ssu-it-landing.vercel.app/",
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

          <ul className="flex flex-wrap items-center gap-x-10 gap-y-6 lg:gap-x-14">
            {PARTNERS.map((partner) => (
              <li key={partner.name}>
                <a
                  href={partner.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 items-center transition-opacity hover:opacity-70"
                >
                  <img
                    src={partner.logo}
                    alt={partner.name}
                    style={{ width: partner.logoWidth }}
                    className="h-auto max-w-full"
                  />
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
