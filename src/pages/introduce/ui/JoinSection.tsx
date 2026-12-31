import { Link } from "react-router-dom";
import { ROUTES } from "@/shared/config";

/** 페이지의 마지막 행동. 채운 버튼은 이 페이지 본문에서 여기 하나뿐이다. */
export function JoinSection() {
  return (
    <section className="py-20 lg:py-28" aria-label="가입 안내">
      <div className="mx-auto flex w-full max-w-268 flex-col items-start gap-8 px-6 lg:flex-row lg:items-end lg:justify-between">
        <h2 className="whitespace-pre-line font-bold text-3xl text-primary-950 leading-tight tracking-dense lg:text-heading1">
          {"우리의 이야기는\n내일도 변함없이 계속돼요"}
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
