/**
 * 임원진 데이터 타입.
 * Notion API 연동 시에도 이 형태를 응답 스키마로 맞춘다 (src/entities/executive/api/executiveApi.ts 참고).
 */
export type Executive = {
  id: string;
  name: string;
  /** 예: "회장", "부회장", "총무", "운영진" */
  role: string;
  department: string;
  /** 예: "24학번" */
  studentId: string;
  /** 명함 앞면 전체를 담은 이미지(Figma에서 내보낸 PNG). 없으면 이름과 직책을 텍스트로 보여준다 */
  frontImageUrl: string | null;
  /** 명함 뒷면 전체를 담은 이미지(Figma에서 내보낸 PNG). 없으면 소속을 텍스트로 보여준다 */
  backImageUrl: string | null;
};

/** 한 해의 임원진 명단. */
export type Roster = { year: number; executives: Executive[] };
