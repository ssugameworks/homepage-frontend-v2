import { ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import { getApplyStatus, useActivities } from "@/entities/activity";
import { IconArrowRight } from "@/shared/assets";
import heroBackground from "@/shared/assets/backgrounds/hero.png";
import { ROUTES } from "@/shared/config";
import { smoothScrollTo, todayKstDateString } from "@/shared/lib";
import { GlassLayer, LIVE_BACKDROP_PROPS } from "@/shared/ui";
import { glassButtonClass } from "./glassButton";

const ctaClass = "h-14 w-full gap-2 whitespace-nowrap px-7 text-subheading text-white md:w-auto";

/** 처음 들어왔을 때 제목, 설명, 버튼 순서로 나타난다. */
const riseClass = "animate-hero-rise motion-reduce:animate-none";

/** 첫 화면. 무엇을 하는 곳인지 제목과 한 줄 설명으로 알리고, 다음에 할 일 두 가지를 준다. */
export function HeroSection() {
  const { data: activities } = useActivities();
  const today = todayKstDateString();
  const openCount = activities?.filter((item) => getApplyStatus(item, today) === "open").length;

  return (
    <section
      className="relative isolate flex h-svh min-h-120 items-end overflow-hidden bg-[#01040f]"
      aria-label="게임웍스 소개"
      data-header-tone="dark"
    >
      <img
        src={heroBackground}
        alt=""
        aria-hidden="true"
        {...LIVE_BACKDROP_PROPS}
        className="-z-20 absolute inset-0 size-full max-w-none animate-hero-drift object-cover object-[72%_center] will-change-transform motion-reduce:animate-none md:object-center"
      />
      {/* 글자가 배경의 밝은 곡선 위에 놓여도 읽히도록 아래쪽만 어둡게 한다. */}
      <div
        aria-hidden="true"
        className="-z-10 absolute inset-x-0 bottom-0 h-4/5 bg-linear-to-t from-[#01040f]/75 to-transparent md:from-[#01040f]/20"
      />

      <div className="mx-auto w-full max-w-268 px-6 pb-24 md:pb-20">
        {/* 좁은 폰에서도 두 줄을 지키고, 낮은 창에서도 버튼까지 한 화면에 들어오는 크기다. */}
        <h1 className="font-bold text-[clamp(1.75rem,min(9.6vw,13svh),6rem)] text-white leading-[1.18] tracking-dense">
          <span className={`block ${riseClass}`}>배우고 도전하며,</span>
          <span className={`block ${riseClass} [animation-delay:80ms]`}>
            가치를 만드는 사람으로
          </span>
        </h1>
        <p
          className={`mt-4 text-pretty font-medium text-body1 text-gray-200 leading-relaxed md:text-subheading lg:mt-6 lg:text-heading3 ${riseClass} [animation-delay:180ms]`}
        >
          게임웍스는 글로벌미디어학부 학술 소모임이에요
        </p>

        <div
          className={`mt-8 flex flex-col gap-3 md:flex-row lg:mt-10 ${riseClass} [animation-delay:280ms]`}
        >
          <Link
            to={ROUTES.REGISTER}
            className={`${glassButtonClass({ variant: "lens" })} ${ctaClass} font-bold`}
          >
            <GlassLayer tint="rgb(0 84 255)" />
            가입하기
          </Link>
          <Link
            to={ROUTES.ACTIVITIES}
            className={`${glassButtonClass({ variant: "lens", sweep: true })} ${ctaClass} group font-medium`}
          >
            <GlassLayer tone="dark" />
            <span className="relative inline-flex items-center gap-2 transition-colors duration-300 group-hover:text-primary-950 group-focus-visible:text-primary-950">
              {openCount ? `모집 중인 활동 ${openCount}개 보기` : "활동 둘러보기"}
              <IconArrowRight aria-hidden className="-rotate-90" />
            </span>
          </Link>
        </div>
      </div>

      {/* 모바일/태블릿 전용 — md 이상은 ScrollIndicator(fixed, 위/아래 토글)가 대신한다.
          fixed로 고정하지 않고 히어로 안에 두어, 첫 화면을 벗어나면 스크롤과 함께 자연스럽게 사라진다. */}
      <button
        type="button"
        onClick={() => smoothScrollTo(window.innerHeight)}
        aria-label="아래로 스크롤"
        className="-translate-x-1/2 absolute bottom-5 left-1/2 flex cursor-pointer items-center justify-center border-0 bg-transparent p-2 md:hidden"
      >
        <ChevronDown className="block size-9 animate-bounce text-gray-200 motion-reduce:animate-none" />
      </button>
    </section>
  );
}
