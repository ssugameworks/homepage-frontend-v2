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
  /** 예: "24학번". 아직 모르면 비워 둔다 */
  studentId?: string;
};

/** 한 해의 임원진 명단. */
export type Roster = { year: number; executives: Executive[] };
