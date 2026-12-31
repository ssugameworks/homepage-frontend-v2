import coffeechatPoster from "@/shared/assets/activity-overlay/poster-coffeechat.jpg";
import ideathonPoster from "@/shared/assets/activity-overlay/poster-ideathon.jpg";
import mentoringPoster from "@/shared/assets/activity-overlay/poster-mentoring.jpg";
import mtPoster from "@/shared/assets/activity-overlay/poster-mt.jpg";
import type { ActivityId, ActivityOverlay } from "./types";

// TODO: 라이팅 확정 필요
/** 홈의 활동 목록과 상세 창이 함께 쓰는 자료. 적힌 순서대로 목록에 보인다. */
export const ACTIVITY_OVERLAYS: Record<ActivityId, ActivityOverlay> = {
  coffeechat: {
    id: "coffeechat",
    title: "커피챗",
    headline: "현업 이야기를 들어요",
    points: [
      "현업에서 일하는 선배의 경험을 직접 들어요.",
      "취업과 진로에 대한 고민도 편하게 나눌 수 있어요.",
      "커피챗에 드는 비용은 모두 게임웍스에서 지원해요.",
    ],
    cover: { src: coffeechatPoster, alt: "게임웍스 겨울 커피챗 포스터" },
  },
  buddy: {
    id: "buddy",
    title: "짝선짝후",
    headline: "미션으로 가까워져요",
    points: [
      "선배와 후배가 한 팀이 되어 미션을 함께해요.",
      "처음 만난 사람과도 자연스럽게 가까워져요.",
    ],
  },
  mentoring: {
    id: "mentoring",
    title: "멘토링",
    headline: "경험을 공유하고 배워요",
    points: [
      "학교 생활, 전공, 소모임까지 먼저 경험한 멘토를 만나요.",
      "궁금한 것을 편하게 질문할 수 있어요.",
      "2026년 2학기에는 디자인솔솔과 함께 운영했어요.",
    ],
    cover: { src: mentoringPoster, alt: "게임웍스와 디자인솔솔의 2학기 멘토링 포스터" },
  },
  ideathon: {
    id: "ideathon",
    title: "아이디어톤",
    headline: "아이디어를 구체화해요",
    points: [
      "팀과 함께 서비스 아이디어를 기획해요.",
      "멘토와 심사위원에게 직접 피드백을 받아요.",
      "2026년에는 디자인솔솔과 함께 연합 아이디어톤 GLOW를 열었어요.",
    ],
    cover: { src: ideathonPoster, alt: "게임웍스와 디자인솔솔의 연합 아이디어톤 GLOW 포스터" },
  },
  flow: {
    id: "flow",
    title: "Flow",
    headline: "서비스로 만들어요",
    points: [
      "아이디어를 실제 서비스로 발전시켜요.",
      "투자 피칭까지 경험해요.",
      "2025년에 Flow: Startup Bridge라는 이름으로 시작했어요.",
    ],
  },
  mt: {
    id: "mt",
    title: "MT",
    headline: "추억을 함께 만들어요",
    points: [
      "1박 2일 동안 함께 시간을 보내요.",
      "학기 중엔 나누지 못했던 이야기까지 편하게 나눠요.",
      "2026년 여름에는 대성리로 떠났어요.",
    ],
    cover: { src: mtPoster, alt: "게임웍스 MT 포스터" },
  },
};
