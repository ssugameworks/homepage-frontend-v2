import type { ActivityId, ActivityOverlay } from "./types";

/**
 * Figma spec — Home/Activity/overlay (overlay/main)
 * - 모달: web 900×745(내부 880, px 70 / py 40) · mobile 340(px 24 / py 30), radius 32, bg #FAFAFA
 * - 헤더: 제목 heading2-700(28 · mobile 20) + 닫기 아이콘 24, divider 1px primary-950,
 *   설명 body2-500(14)
 * - 소제목: heading3-700(22 · mobile 18) / 블록 간 간격 48(web) · 32(mobile)
 * - mobile: 소제목 아래 pagination bar(트랙 100×5) + 카드 가로 스와이프
 *
 * 소제목(section.title)은 라이팅이 아직 확정되지 않아 생략한다 — Section이 title 없는
 * 섹션도 캐러셀/그리드만으로 정상 렌더링한다.
 *
 * 실제 자료가 준비된 활동만 등록한다. 등록된 활동의 카드에만 상세 버튼이 나온다.
 */
export const ACTIVITY_OVERLAYS: Partial<Record<ActivityId, ActivityOverlay>> = {};
