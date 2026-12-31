import { tv } from "tailwind-variants";
import DarkEmblem from "@/shared/assets/images/executive-card-emblem.webp";
import LightEmblem from "@/shared/assets/images/team-card-emblem-light.webp";
import "./teamCard.css";

const EMBLEMS = { dark: DarkEmblem, light: LightEmblem };

// text-heading2 같은 글자 크기를 색으로 잘못 알고 지우지 않도록 클래스 합치기를 끈다.
const card = tv(
  {
    slots: {
      base: "team-card relative mt-6 overflow-hidden rounded-2xl px-6 pt-36 pb-6 lg:mt-10 lg:p-10",
      // 흐르는 색에 덮여 흐려지지 않게 그 위에 둔다.
      emblem:
        "z-1 -top-4 -right-8 lg:-translate-y-1/2 pointer-events-none absolute h-56 w-auto max-w-none select-none lg:top-[62%] lg:right-[2%] lg:h-92",
      role: "text-body2 lg:text-body1",
      names:
        "mt-1 flex flex-wrap gap-x-4 gap-y-1 font-bold text-heading3 tracking-dense lg:mt-2 lg:gap-x-7 lg:text-heading2",
    },
    variants: {
      tone: {
        dark: {
          base: "bg-[#070c14] bg-[radial-gradient(90%_90%_at_70%_0%,#15233d,transparent),radial-gradient(80%_80%_at_25%_100%,#101d35,transparent)]",
          emblem: "opacity-70",
          role: "text-primary-200",
          names: "text-white",
        },
        // 링크 공유 이미지(public/og.png)와 같은 하늘색 유리 느낌
        light: {
          base: "bg-[linear-gradient(120deg,#cfe6ff,#e6f2ff_50%,#c9e0ff)]",
          emblem: "opacity-80",
          role: "text-primary-700",
          names: "text-primary-950",
        },
      },
    },
  },
  { twMerge: false }
);

type TeamCardProps = {
  tone: "dark" | "light";
  groups: { role: string; names: string[] }[];
};

/** 한 팀을 카드 한 장에 역할별로 모은다. 이름은 역할과 상관없이 모두 같은 크기다. */
export function TeamCard({ tone, groups }: TeamCardProps) {
  const { base, emblem, role: roleClass, names: namesClass } = card({ tone });
  return (
    <div data-tone={tone} className={base()}>
      <img src={EMBLEMS[tone]} alt="" aria-hidden className={emblem()} />
      <dl className="relative z-1 flex flex-col gap-6 lg:gap-8">
        {groups.map(({ role, names }) => (
          <div key={role}>
            <dt className={roleClass()}>{role}</dt>
            <dd>
              <ul className={namesClass()}>
                {names.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
