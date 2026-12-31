import { Link } from "react-router-dom";
import { IconLogoMark } from "@/shared/assets";
import { ROUTES } from "@/shared/config";
import { sectionColumnClass } from "./section";

/** 한 벌에 들어가는 로고 개수 — 가장 넓은 화면에서도 왼쪽으로 흐를 때 빈틈이 안 보일 만큼 넉넉하게 둔다. */
const LOGO_COUNT_PER_SET = 14;

/** 배경에 깔리는, 왼쪽으로 무한히 흐르는 로고 패턴. 콘텐츠를 통째로 2벌 이어붙여 -50%만큼 옮기는
 * 방식이라, 로고 사이 간격은 이 컴포넌트의 gap/크기 값만 바꾸면 되고 별도 이미지 에셋을 건드릴 필요가 없다. */
function CtaLogoMarquee() {
  const logos = Array.from({ length: LOGO_COUNT_PER_SET });

  return (
    <div aria-hidden="true" className="-z-10 absolute inset-0 overflow-hidden">
      <div className="flex h-full w-max animate-marquee-left items-center motion-reduce:animate-none">
        {[0, 1].map((setIndex) => (
          <div key={setIndex} className="flex shrink-0 items-center gap-x-14 px-7">
            {logos.map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: 순서가 바뀌지 않는 순수 장식용 반복이라 인덱스로 충분하다.
              <IconLogoMark key={i} className="size-32 shrink-0 py-4 text-white/5" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** 페이지의 마지막 행동. 히어로의 가입 버튼에서 결정하지 못한 사람에게 한 번 더 묻는다. */
export function CtaSection() {
  return (
    <section
      className="relative isolate overflow-hidden bg-linear-to-r from-primary-800 to-primary-700"
      aria-label="가입 안내"
      data-header-tone="dark"
    >
      <CtaLogoMarquee />

      <div
        className={`flex flex-col items-start gap-8 py-20 lg:flex-row lg:items-end lg:justify-between lg:py-28 ${sectionColumnClass}`}
      >
        <h2 className="font-bold text-3xl text-white leading-tight tracking-dense md:text-heading1 lg:text-hero">
          함께 몰입하고 성장할
          <br />
          여러분을 기다려요
        </h2>
        <Link
          to={ROUTES.REGISTER}
          className="inline-flex h-14 w-full shrink-0 items-center justify-center rounded-full bg-white px-8 font-bold text-primary-700 text-subheading transition-colors hover:bg-white/90 md:w-auto"
        >
          가입하기
        </Link>
      </div>
    </section>
  );
}
