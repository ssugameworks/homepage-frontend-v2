import { Link } from "react-router-dom";
import { ROUTES } from "@/shared/config";
import { CtaMarquee } from "./CtaMarquee";
import { sectionColumnClass } from "./section";

/** 페이지의 마지막 행동. 히어로의 가입 버튼에서 결정하지 못한 사람에게 한 번 더 묻는다. */
export function CtaSection() {
  return (
    <section
      className="home-cta relative isolate overflow-hidden bg-linear-to-r from-primary-800 to-primary-700"
      aria-label="가입 안내"
      data-header-tone="dark"
    >
      <CtaMarquee />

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
