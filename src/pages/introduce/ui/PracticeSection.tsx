import { Link } from "react-router-dom";
import { IconArrowRight } from "@/shared/assets";
import { ROUTES } from "@/shared/config";

/** 홈의 활동 소개에 있는 사실만 모아, 배우고 만들고 키우는 순서로 묶는다. */
const PRACTICES = [
  {
    title: "스터디와 멘토링으로 배워요",
    description:
      "먼저 경험한 멘토에게 편하게 질문하고, 현업에서 일하는 선배의 이야기도 직접 들어요.",
  },
  {
    title: "아이디어톤과 해커톤에서 만들어요",
    description: "팀과 함께 서비스 아이디어를 기획하고, 멘토와 심사위원에게 직접 피드백을 받아요.",
  },
  {
    title: "Flow에서 서비스로 키워요",
    description: "아이디어를 실제 서비스로 발전시키고, 투자 피칭까지 경험해요.",
  },
  {
    title: "선배, 후배와 가까워져요",
    description: "짝선짝후에서 한 팀이 되어 미션을 함께하고, 1박\u00a02일\u00a0MT도 떠나요.",
  },
];

export function PracticeSection() {
  return (
    <section className="py-20 lg:py-36" aria-label="게임웍스에서 하는 일">
      <div className="mx-auto grid w-full max-w-268 gap-12 px-6 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <h2 className="whitespace-pre-line font-bold text-3xl text-primary-950 leading-tight tracking-dense md:text-heading1 lg:sticky lg:top-28 lg:self-start lg:text-hero">
          {"기획, 디자인, 개발을\n함께 배우고\n직접 만들어요"}
        </h2>

        <div className="flex flex-col items-start gap-10 lg:gap-12 lg:pt-3">
          <ul className="flex flex-col gap-9 lg:gap-11">
            {PRACTICES.map((practice) => (
              <li key={practice.title} className="scroll-rise flex flex-col gap-2">
                <h3 className="font-bold text-primary-950 text-xl leading-snug tracking-dense lg:text-heading3">
                  {practice.title}
                </h3>
                <p className="text-pretty text-body1 text-gray-700 leading-relaxed lg:text-subheading lg:leading-relaxed">
                  {practice.description}
                </p>
              </li>
            ))}
          </ul>

          <Link
            to={ROUTES.ACTIVITIES}
            className="inline-flex min-h-11 items-center gap-2 font-medium text-primary-600 text-subheading underline-offset-4 hover:underline"
          >
            활동 살펴보기
            <IconArrowRight aria-hidden className="-rotate-90" />
          </Link>
        </div>
      </div>
    </section>
  );
}
