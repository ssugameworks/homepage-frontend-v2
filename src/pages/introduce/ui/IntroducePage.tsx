import { ScrollIndicator } from "@/shared/ui";
import { FounderQuoteSection } from "./FounderQuoteSection";
import { HeroSection } from "./HeroSection";
import { HistorySection } from "./HistorySection";
import { JoinSection } from "./JoinSection";
import { PracticeSection } from "./PracticeSection";
import "./introduce.css";

/**
 * 가입을 고민하는 학생이 궁금해할 순서로 놓는다.
 * 어떤 곳인지 → 들어오면 무엇을 하는지 → 실제로 해 온 일 → 창립자의 말 → 가입
 *
 * 연혁이 최신순이라 2000년 창립에서 끝나고, 바로 창립자의 말로 이어진다.
 */
export default function IntroducePage() {
  return (
    <div className="bg-surface-white">
      <HeroSection />
      <PracticeSection />
      <HistorySection />
      <FounderQuoteSection />
      <JoinSection />
      <ScrollIndicator />
    </div>
  );
}
