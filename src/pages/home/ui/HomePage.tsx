import { ActivitiesSection } from "./ActivitiesSection";
import { CtaSection } from "./CtaSection";
import { FaqSection } from "./FaqSection";
import { HeroSection } from "./HeroSection";
import { HistorySection } from "./HistorySection";
import { IntroSection } from "./IntroSection";
import { PartnersSection } from "./PartnersSection";
import { ScrollIndicator } from "./ScrollIndicator";
import "./home.css";

/**
 * 가입을 고민하는 학생이 궁금해할 순서로 놓는다.
 * 어떤 곳인지 → 무엇을 하는지 → 믿을 만한지 → 남은 궁금증 → 가입
 */
export default function HomePage() {
  return (
    <div className="bg-white">
      <HeroSection />
      <IntroSection />
      <ActivitiesSection />
      <HistorySection />
      <PartnersSection />
      <FaqSection />
      <CtaSection />
      <ScrollIndicator />
    </div>
  );
}
