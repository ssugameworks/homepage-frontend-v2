import { tv } from "tailwind-variants";
import DarkEmblem from "@/shared/assets/images/executive-card-emblem.webp";
import LightEmblem from "@/shared/assets/images/team-card-emblem-light.webp";
import "./teamCard.css";

const EMBLEMS = { dark: DarkEmblem, light: LightEmblem };

/** 불러오는 동안 글자 자리를 잡는다. 글자는 보이지 않고 막대로만 나온다. */
const PLACEHOLDER_GROUPS = [
  { role: "회장", names: ["이름일"] },
  { role: "부회장", names: ["이름일", "이름이", "이름삼"] },
  { role: "총무", names: ["이름일"] },
];

// text-heading2 같은 글자 크기를 색으로 잘못 알고 지우지 않도록 클래스 합치기를 끈다.
const card = tv(
  {
    slots: {
      // 직책이 셋보다 적어도 불러온 뒤 높이가 바뀌지 않게, 세 줄이 들어가는 높이를 지킨다.
      base: "team-card relative mt-6 min-h-93.25 overflow-hidden rounded-2xl px-6 pt-36 pb-6 lg:mt-10 lg:min-h-86 lg:p-10",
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
  /** 아직 불러오는 중이면 비워 둔다. */
  groups: { role: string; names: string[] }[] | undefined;
};

/** 한 팀을 카드 한 장에 역할별로 모은다. 이름은 역할과 상관없이 모두 같은 크기다. */
export function TeamCard({ tone, groups }: TeamCardProps) {
  const { base, emblem, role: roleClass, names: namesClass } = card({ tone });
  const textClass = groups
    ? undefined
    : "animate-pulse rounded-md bg-white/15 text-transparent motion-reduce:animate-none";
  return (
    <div data-tone={tone} className={base()}>
      <img src={EMBLEMS[tone]} alt="" aria-hidden className={emblem()} />
      <dl
        aria-hidden={!groups}
        className={`relative z-1 flex flex-col gap-6 lg:gap-8 ${groups ? "" : "skeleton-late"}`}
      >
        {(groups ?? PLACEHOLDER_GROUPS).map(({ role, names }) => (
          <div key={role}>
            <dt className={roleClass()}>
              <span className={textClass}>{role}</span>
            </dt>
            <dd>
              <ul className={namesClass()}>
                {names.map((name) => (
                  <li key={name}>
                    <span className={textClass}>{name}</span>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
