import { Link } from "react-router-dom";
import { type SiteSettings, useSiteSettings } from "@/entities/site-setting";
import { ROUTES } from "@/shared/config";

/** 누가 가입할 수 있는지. 노션 "사이트 설정"의 가입 대상을 따른다. */
const HEADING: Record<SiteSettings["membership"], string> = {
  all: "전공과 학년에 상관없이\n함께할 수 있어요",
  college: "IT대학이라면 전공과\n학년에 상관없이 함께해요",
  department: "글로벌미디어학부라면\n학년에 상관없이 함께해요",
};

/** 페이지의 마지막 행동. 채운 버튼은 이 페이지 본문에서 여기 하나뿐이다. */
export function JoinSection() {
  const { data: settings } = useSiteSettings();

  return (
    <section className="py-20 lg:py-28" aria-label="가입 안내">
      <div className="mx-auto flex w-full max-w-268 flex-col items-start gap-8 px-6 lg:flex-row lg:items-end lg:justify-between">
        <h2 className="whitespace-pre-line font-bold text-3xl text-primary-950 leading-tight tracking-dense lg:text-heading1">
          {settings ? HEADING[settings.membership] : "게임웍스와\n함께해 보세요"}
        </h2>
        <Link
          to={ROUTES.REGISTER}
          className="inline-flex h-13 shrink-0 items-center justify-center rounded-full bg-primary-600 px-8 font-medium text-subheading text-white transition-colors hover:bg-primary-700"
        >
          가입하기
        </Link>
      </div>
    </section>
  );
}
