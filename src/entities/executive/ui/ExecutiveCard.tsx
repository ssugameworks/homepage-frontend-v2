import { tv } from "tailwind-variants";
import Emblem from "@/shared/assets/images/executive-card-emblem.webp";
import type { Executive } from "../model/types";

const card = tv({
  slots: {
    base: "relative flex h-full flex-col justify-end overflow-hidden rounded-2xl bg-[#070c14] bg-[radial-gradient(90%_90%_at_70%_0%,#15233d,transparent),radial-gradient(80%_80%_at_25%_100%,#101d35,transparent)]",
    name: "relative font-bold text-white tracking-dense",
    role: "relative text-primary-200",
  },
  variants: {
    featured: {
      true: {
        base: "aspect-2/1 p-5 lg:aspect-auto lg:p-7",
        name: "text-3xl lg:text-5xl",
        role: "mt-1 text-body1 lg:mt-2 lg:text-subheading",
      },
      false: {
        base: "aspect-8/5 p-4 lg:p-5",
        name: "text-heading3 lg:text-heading2",
        role: "mt-0.5 text-body2 lg:mt-1 lg:text-body1",
      },
    },
    wide: { true: { base: "aspect-16/5 lg:aspect-8/5" } },
  },
});

type ExecutiveCardProps = {
  executive: Executive;
  /** 회장처럼 가장 먼저 보여야 할 사람을 크게 보여 준다. */
  featured?: boolean;
  /** 모바일에서 한 줄을 다 쓰는 카드. 높이는 옆 카드들과 같게 유지한다. */
  wide?: boolean;
};

/** 게임웍스 명함의 어두운 남색 배경 카드. 로고가 여러 번 겹쳐 보이면 이름이 묻혀서 큰 카드에만 넣는다. */
export function ExecutiveCard({ executive, featured = false, wide = false }: ExecutiveCardProps) {
  const { base, name, role } = card({ featured, wide });
  return (
    <article className={base()}>
      {featured ? (
        <img
          src={Emblem}
          alt=""
          aria-hidden
          className="-right-[2%] pointer-events-none absolute top-[8%] h-full w-auto max-w-none select-none opacity-70"
        />
      ) : null}
      <h3 className={name()}>{executive.name}</h3>
      <p className={role()}>{executive.role}</p>
    </article>
  );
}
