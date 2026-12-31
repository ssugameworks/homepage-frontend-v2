import NumberFlow from "@number-flow/react";
import { ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import { getApplyStatus, useActivities } from "@/entities/activity";
import { IconArrowRight } from "@/shared/assets";
import heroBackground from "@/shared/assets/backgrounds/hero.png";
import { ROUTES } from "@/shared/config";
import { smoothScrollTo, todayKstDateString } from "@/shared/lib";
import { GlassLayer, LIVE_BACKDROP_PROPS } from "@/shared/ui";
import { glassButtonClass } from "./glassButton";

/** 게임웍스 소개 히어로 섹션. */
export function HeroSection() {
  const { data: activities } = useActivities();
  // 지금 신청할 수 있는 활동 수. 로딩 중이거나 실패 시 null로 두어 문구를 숨긴다.
  const recruitingCount = activities
    ? activities.filter((item) => getApplyStatus(item, todayKstDateString()) === "open").length
    : null;

  return (
    <section
      className="relative isolate flex h-svh min-h-140 items-center overflow-hidden bg-[#01040f] md:min-h-160"
      aria-label="게임웍스 소개"
      data-header-tone="dark"
    >
      <img
        src={heroBackground}
        alt=""
        aria-hidden="true"
        {...LIVE_BACKDROP_PROPS}
        className="-z-10 absolute inset-0 size-full max-w-none animate-hero-drift object-cover object-[72%_center] will-change-transform motion-reduce:animate-none md:object-center"
      />

      <div className="mx-auto flex w-full max-w-268 flex-col gap-10 px-6 md:gap-8">
        <h1 className="flex flex-col gap-2 whitespace-pre-line font-bold text-4xl text-white leading-tight tracking-dense md:text-6xl lg:text-[80px]">
          <span>배우고 도전하며,</span>
          <span>가치를 만드는 사람으로</span>
        </h1>

        <div className="flex flex-col gap-6 md:gap-8">
          {recruitingCount !== null && recruitingCount > 0 ? (
            <p className="font-bold text-xl text-gray-100 leading-normal md:typo-heading2">
              지금 참여할 수 있는 활동이{" "}
              <span className="text-primary-400">
                <NumberFlow value={recruitingCount} suffix="개" />
              </span>{" "}
              있어요
            </p>
          ) : null}

          <div className="flex flex-col items-stretch gap-4 md:items-start">
            <Link
              to={ROUTES.REGISTER}
              className={`${glassButtonClass({ variant: "lens" })} w-full gap-4 px-8 py-4 md:w-auto md:px-4 md:py-2`}
            >
              <GlassLayer tint="rgb(0 84 255)" />
              <span className="inline-flex items-center gap-2 whitespace-nowrap font-bold text-lg text-white leading-normal md:typo-heading3">
                가입하기
                <IconArrowRight className="-rotate-90 hidden md:block" />
              </span>
            </Link>
            <Link
              to={ROUTES.ACTIVITIES}
              className={`${glassButtonClass({ variant: "lens", sweep: true })} group w-full gap-4 px-8 py-4 md:w-auto md:px-4 md:py-2`}
            >
              <GlassLayer tone="dark" />
              <span className="relative inline-flex items-center gap-2 whitespace-nowrap font-medium text-lg text-white leading-normal transition-colors duration-300 group-hover:text-primary-950 group-focus-visible:text-primary-950 md:typo-heading3 md:typo-medium">
                모집 중인 활동 보기
                <IconArrowRight className="-rotate-90 hidden md:block" />
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* 모바일/태블릿 전용 — md 이상은 ScrollIndicator(fixed, 위/아래 토글)가 대신한다.
          fixed로 고정하지 않고 히어로 안에 두어, 첫 화면을 벗어나면 스크롤과 함께 자연스럽게 사라진다. */}
      <button
        type="button"
        onClick={() => smoothScrollTo(window.innerHeight)}
        aria-label="아래로 스크롤"
        className="-translate-x-1/2 absolute bottom-10 left-1/2 flex cursor-pointer items-center justify-center border-0 bg-transparent p-2 md:hidden"
      >
        <ChevronDown className="block size-9 animate-bounce text-gray-200 motion-reduce:animate-none" />
      </button>
    </section>
  );
}
