import quoteBackground from "@/shared/assets/backgrounds/introduce-hero.webp";
import { GlassLayer, LIVE_BACKDROP_PROPS } from "@/shared/ui";

/** 창립자의 말. 누가 한 말인지는 작게, 말 자체를 크게 보여 준다. */
export function FounderQuoteSection() {
  return (
    <section
      className="relative isolate overflow-hidden bg-[#01040f] px-6 py-20 lg:py-32"
      aria-label="창립자의 말"
      data-header-tone="dark"
    >
      {/* 유리가 굴절시킬 무늬. 아래쪽 워터마크가 잘려 나가도록 구간보다 길게 깐다. */}
      <img
        src={quoteBackground}
        alt=""
        aria-hidden="true"
        {...LIVE_BACKDROP_PROPS}
        className="-z-20 absolute inset-x-0 top-0 h-[118%] w-full max-w-none object-cover object-top opacity-65"
      />

      <figure className="relative isolate mx-auto flex w-full max-w-256 flex-col gap-6 rounded-3xl px-6 py-9 shadow-[0_12px_40px_rgba(0,0,0,0.28)] lg:gap-9 lg:px-16 lg:py-16">
        <GlassLayer tone="dark" />
        <figcaption>
          <h2 className="text-balance font-medium text-body1 text-gray-200 leading-relaxed lg:text-subheading">
            창립자 윤정하님께서 게임웍스에게 해주고 싶은 말
          </h2>
        </figcaption>
        <blockquote className="flex flex-col gap-4 font-bold text-white text-xl leading-normal md:text-2xl md:leading-normal tracking-dense lg:gap-5 lg:text-3xl lg:leading-normal">
          <p className="text-pretty">
            학부 선후배 그리고 동기들과 함께하는 이 시간을 즐기시길 바랍니다.
          </p>
          <p className="text-pretty">
            순수한 목적으로 하루하루 진실되게 살아가신다면 보이지 않는 불확실한 미래가 조금씩 보이기
            시작할 것입니다
          </p>
        </blockquote>
      </figure>
    </section>
  );
}
