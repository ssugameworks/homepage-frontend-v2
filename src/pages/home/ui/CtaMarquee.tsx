import { type Easing, motion } from "framer-motion";
import { type ReactNode, useRef } from "react";
import { IconLogoMark } from "@/shared/assets";
import { useOddMark } from "./useOddMark";

/** 한 벌에서 되풀이하는 횟수. 가장 넓은 화면에서도 왼쪽으로 흐를 때 빈틈이 안 보일 만큼 넉넉하게 둔다. */
const REPEATS_PER_SET = 3;

const markClass = "h-24 w-auto shrink-0 text-white/5";

/** 로고처럼 면이 꽉 찬 모양. 면이 겹치면 그 부분만 진해지므로 도형끼리 겹치지 않게 그린다. */
function Mark({
  width,
  className = "",
  children,
}: {
  width: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <svg
      viewBox={`0 0 ${width} 96`}
      width={width}
      height="96"
      fill="currentColor"
      aria-hidden="true"
      className={`${markClass} ${className}`}
    >
      {children}
    </svg>
  );
}

type OddProps = { odd: boolean };

/** 게임: 게임패드. 십자키와 버튼은 뚫어서 보여 준다. 이상해지면 뛰어서 동전을 얻고 혼자 버튼을 연타한다. */
function GameMark({ odd }: OddProps) {
  return (
    <Mark width={128} className={`overflow-visible ${odd ? "home-cta-game" : ""}`}>
      <g className="home-cta-pad">
        <path
          fillRule="evenodd"
          d="M34 10h60c16 0 27 11 30 27l4 31c1 12-6 20-15 20-7 0-11-4-15-9l-9-11H39l-9 11c-4 5-8 9-15 9C6 88-1 80 0 68l4-31C7 21 18 10 34 10Zm0 16v9h-9v8h9v9h8v-9h9v-8h-9v-9ZM83 39a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM97 24a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z"
        />
        <path className="home-cta-press" d="M34 26v9h-9v8h9v9h8v-9h9v-8h-9v-9Z" />
        <circle className="home-cta-press [animation-delay:1.2s]" cx="83" cy="46" r="7" />
        <circle className="home-cta-press [animation-delay:1.3s]" cx="97" cy="31" r="7" />
      </g>
      <g className="home-cta-coin">
        <path fillRule="evenodd" d="M64-18a12 12 0 1 0 0 24 12 12 0 0 0 0-24Zm-2.5 6h5v12h-5Z" />
      </g>
    </Mark>
  );
}

/** 기획: 전구. 이상해지면 깜빡이다 불이 켜진다. */
function PlanningMark({ odd }: OddProps) {
  return (
    <Mark width={72} className={odd ? "home-cta-bulb-on" : ""}>
      <path d="M36 0a36 36 0 0 0-20 65.9V70h40v-4.1A36 36 0 0 0 36 0Zm0 14v11a11 11 0 0 0-11 11H14a22 22 0 0 1 22-22Z" />
      <path d="M16 75h40v8H16zM24 88h24v8H24z" />
    </Mark>
  );
}

/** 디자인: 펜촉. 이상해지면 뒤집혀서 물결선을 긋고 돌아온다. */
function DesignMark({ odd }: OddProps) {
  return (
    <Mark width={68} className={`overflow-visible ${odd ? "home-cta-design" : ""}`}>
      <g className="home-cta-pen">
        <path d="M31 4v33.6a9 9 0 1 0 6 0V4l31 42-14 32H14L0 46Z" />
        <path d="M14 84h40v12H14z" />
      </g>
      <path
        className="home-cta-line"
        pathLength={1}
        fill="none"
        stroke="#fff"
        strokeWidth="6"
        d="M-16 98q8-9 16 0t16 0 16 0 16 0 16 0 16 0"
      />
    </Mark>
  );
}

/**
 * [평소, 중간, 표정] 모양. 꼭짓점 수가 같아야 매끄럽게 이어진다.
 * 괄호는 굵기가 일정한 선이고, 팔 길이도 그대로 둬서 경첩처럼 꺾인다.
 */
const BRACKETS = {
  left: ["M39 19L10 48L39 77", "M22 7L22 48L22 89", "M5 19L34 48L5 77"],
  right: ["M85 19L114 48L85 77", "M102 7L102 48L102 89", "M119 19L90 48L119 77"],
};
const SLASH = [
  "M66 8L79 8L58 88L45 88Z",
  "M77.5 39.5L84.5 46.5L46.5 84.5L39.5 77.5Z",
  "M76 71L76 80L48 80L48 71Z",
];

const MORPH_EASE: Easing[] = ["easeIn", "easeOut"];

/** 개발: 코드 괄호. 이상해지면 괄호가 반대로 꺾이고 빗금이 누워서 >_< 표정이 된다. */
function DevelopmentMark({ odd }: OddProps) {
  const morph = (shapes: string[]) => ({
    initial: false,
    animate: { d: odd ? shapes : [...shapes].reverse() },
    transition: { duration: 0.6, ease: MORPH_EASE },
  });

  return (
    <Mark width={124}>
      <motion.path {...morph(SLASH)} />
      {Object.entries(BRACKETS).map(([side, shapes]) => (
        <motion.path
          key={side}
          fill="none"
          stroke="currentColor"
          strokeWidth="14.14"
          strokeMiterlimit="10"
          {...morph(shapes)}
        />
      ))}
    </Mark>
  );
}

/**
 * 배경에서 왼쪽으로 끝없이 흐르는 로고와 게임, 기획, 디자인, 개발 그림.
 * 똑같은 두 벌을 이어 붙여 -50%만큼 옮기므로 이음매가 보이지 않는다.
 */
export function CtaMarquee() {
  const ref = useRef<HTMLDivElement>(null);
  const oddMark = useOddMark(ref);

  return (
    <div ref={ref} aria-hidden="true" className="-z-10 absolute inset-0 overflow-hidden">
      {/* 좁은 화면에서는 버튼이 폭을 다 차지해 그림을 가리므로 제목 높이로 올린다. */}
      <div className="flex h-full w-max animate-marquee-left items-start pt-17 [animation-duration:36s] motion-reduce:animate-none lg:items-center lg:pt-0">
        {[0, 1].map((setIndex) => (
          <div key={setIndex} className="flex shrink-0 items-center gap-x-22 px-11">
            {Array.from({ length: REPEATS_PER_SET }, (_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: 순서가 바뀌지 않는 순수 장식용 반복이라 인덱스로 충분하다.
              <div key={i} className="flex shrink-0 items-center gap-x-22">
                <IconLogoMark className={markClass} />
                <GameMark odd={oddMark === "game"} />
                <PlanningMark odd={oddMark === "planning"} />
                <DesignMark odd={oddMark === "design"} />
                <DevelopmentMark odd={oddMark === "development"} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
