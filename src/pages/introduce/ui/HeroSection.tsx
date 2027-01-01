import introduceHeroBackground from "@/shared/assets/backgrounds/introduce-hero.webp";
import { HeroScrollButton, LIVE_BACKDROP_PROPS } from "@/shared/ui";

const riseClass = "animate-hero-rise motion-reduce:animate-none";

/** 어떤 곳인지 한 번에 알려 주는 첫 화면. 메인처럼 화면을 꽉 채운다. */
export function HeroSection() {
  return (
    <section
      className="relative isolate flex h-svh min-h-120 items-end overflow-hidden bg-[#01040f]"
      aria-label="게임웍스 소개"
      data-header-tone="dark"
    >
      {/* 이미지 아래쪽에 남은 워터마크가 잘려 나가도록 구간보다 길게 깐다. */}
      <img
        src={introduceHeroBackground}
        alt=""
        aria-hidden="true"
        {...LIVE_BACKDROP_PROPS}
        className="-z-20 absolute inset-x-0 top-0 h-[118%] w-full max-w-none animate-hero-drift object-cover object-top will-change-transform motion-reduce:animate-none"
      />
      <div
        aria-hidden="true"
        className="-z-10 absolute inset-0 bg-linear-to-b from-transparent via-black/20 to-black/85"
      />

      <div className="mx-auto flex w-full max-w-268 flex-col gap-5 px-6 pt-28 pb-24 md:pb-20 lg:gap-7">
        <h1 className="font-bold text-[clamp(1.5rem,7.6vw,1.875rem)] text-white leading-tight sm:text-4xl md:text-6xl lg:text-7xl">
          <span className={`block ${riseClass}`}>게임 개발로 시작해</span>{" "}
          <span className={`block [animation-delay:120ms] ${riseClass}`}>
            기획, 디자인까지 넓혔어요
          </span>
        </h1>
        <p
          className={`text-balance font-medium text-gray-200 text-subheading leading-relaxed [animation-delay:280ms] lg:text-heading3 ${riseClass}`}
        >
          2000년부터 이어 온 숭실대 글로벌미디어학부 학술 소모임이에요
        </p>
      </div>

      <HeroScrollButton />
    </section>
  );
}
