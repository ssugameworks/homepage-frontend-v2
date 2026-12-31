import { IconLogoMark } from "@/shared/assets";
import quoteBackground from "@/shared/assets/backgrounds/introduce-hero.png";
import { GlassLayer } from "@/shared/ui";

/**
 * Figma spec (web/introduce · 웹3, 1440×1024)
 * - 배경: radial-gradient(#122138 → #09111c → #04080e → black), 로고 마크 워터마크 2개
 *   인용구 카드의 유리가 굴절시킬 무늬가 있도록 히어로 이미지를 옅게 깐다.
 * - 타이틀: heading1-700(38) primary/400(#4d97ff)
 * - 인용구 카드: glass-float(soft border + drop-shadow), heading2-500(28) color/logo(#ececec)
 */
export function FounderQuoteSection() {
  return (
    <section
      className="relative isolate flex items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_center,_#122138_0%,_#09111c_50%,_#04080e_75%,_#000000_100%)] px-6 py-20 lg:py-32"
      aria-label="창립자 인터뷰"
      data-header-tone="dark"
    >
      <img
        src={quoteBackground}
        alt=""
        aria-hidden="true"
        data-glisse-backdrop=""
        className="-z-20 absolute inset-0 size-full max-w-none object-cover opacity-60"
      />
      <div
        aria-hidden="true"
        className="-z-10 absolute inset-0 bg-linear-to-b from-black via-transparent to-black"
      />
      <IconLogoMark
        aria-hidden
        className="-top-10 -left-16 pointer-events-none absolute size-56 rotate-[-25deg] text-white/5 lg:size-80"
      />
      <IconLogoMark
        aria-hidden
        className="-bottom-16 -right-12 pointer-events-none absolute size-64 rotate-[18deg] text-white/5 lg:size-96"
      />

      <div className="relative flex w-full max-w-225 flex-col items-center gap-10 text-center lg:gap-16">
        <h2 className="whitespace-pre-line font-bold text-2xl text-primary-400 leading-normal tracking-dense lg:text-heading1">
          {"창립자 윤정하님께서\n게임웍스에게 해주고 싶은 말"}
        </h2>

        <div className="relative isolate w-full rounded-3xl px-6 py-8 shadow-[0_12px_40px_rgba(0,0,0,0.28)] lg:px-12 lg:py-12">
          <GlassLayer tone="dark" />
          <p className="whitespace-pre-line font-medium text-body1 text-logo leading-relaxed lg:text-heading2">
            {
              "학부 선후배 그리고 동기들과 함께하는 이 시간을 즐기시길 바랍니다.\n순수한 목적으로 하루하루 진실되게 살아가신다면 보이지 않는\n불확실한 미래가 조금씩 보이기 시작할 것입니다"
            }
          </p>
        </div>
      </div>
    </section>
  );
}
