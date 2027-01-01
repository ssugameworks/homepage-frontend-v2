import type { Executive, Roster } from "../model/types";

function executive(id: string, name: string, role: string, studentId?: string): Executive {
  return { id, name, role, department: "글로벌미디어학부", studentId };
}

/** 현재 임원진 명단. 임기가 바뀌면 이 값을 PAST_ROSTERS로 옮기고 year와 명단을 함께 교체한다. */
const CURRENT_ROSTER: Roster = {
  year: 2027,
  executives: [
    executive("exec-01", "이예현", "회장"),
    executive("exec-02", "김도경", "부회장"),
    executive("exec-03", "김윤교", "부회장"),
    executive("exec-04", "송태환", "부회장"),
    executive("exec-05", "이재현", "부회장"),
    executive("exec-06", "이정혁", "부회장"),
  ],
};

/**
 * 임원진 목록을 가져온다.
 * TODO: Notion API 연동 시 아래 구현을 실제 API 호출로 교체.
 */
export async function fetchCurrentRoster(): Promise<Roster> {
  return CURRENT_ROSTER;
}

/**
 * 과거 연도 임원진 실제 명단. 이름 앞 숫자는 학번(기수) — 예: "17 장현준" = 17학번 장현준.
 */
const PAST_ROSTERS: Roster[] = [
  {
    year: 2026,
    executives: [
      executive("past-2026-01", "조영찬", "회장"),
      executive("past-2026-02", "장윤아", "회장"),
      executive("past-2026-03", "유다은", "부회장"),
      executive("past-2026-04", "최서정", "부회장"),
      executive("past-2026-05", "홍준우", "부회장", "24학번"),
      executive("past-2026-06", "최지원", "부회장"),
      executive("past-2026-07", "박서영", "총무"),
    ],
  },
  {
    year: 2025,
    executives: [
      executive("past-2025-01", "이나현", "회장", "24학번"),
      executive("past-2025-02", "이재범", "총무", "24학번"),
      executive("past-2025-03", "강우현", "부회장", "24학번"),
      executive("past-2025-04", "홍준우", "부회장", "24학번"),
      executive("past-2025-05", "이가은", "총무", "24학번"),
      executive("past-2025-06", "남지윤", "부회장", "24학번"),
      executive("past-2025-07", "임법준", "부회장", "22학번"),
      executive("past-2025-08", "황은성", "부회장", "24학번"),
    ],
  },
  {
    year: 2024,
    executives: [
      executive("past-2024-01", "문세종", "회장", "20학번"),
      executive("past-2024-02", "민경민", "총무", "22학번"),
      executive("past-2024-03", "최원재", "부회장", "21학번"),
      executive("past-2024-04", "강민지", "부회장", "23학번"),
    ],
  },
  {
    year: 2023,
    executives: [
      executive("past-2023-01", "유재준", "회장", "19학번"),
      executive("past-2023-02", "조태현", "총무", "20학번"),
      executive("past-2023-03", "이지희", "부회장", "19학번"),
      executive("past-2023-04", "유윤상", "부회장", "20학번"),
    ],
  },
  {
    year: 2022,
    executives: [
      executive("past-2022-01", "이지희", "회장", "19학번"),
      executive("past-2022-02", "김가영", "총무", "19학번"),
      executive("past-2022-03", "변우진", "부회장", "21학번"),
      executive("past-2022-04", "임정하", "부회장", "21학번"),
    ],
  },
  {
    year: 2021,
    executives: [
      executive("past-2021-01", "장현준", "회장", "17학번"),
      executive("past-2021-02", "방지훈", "총무", "19학번"),
      executive("past-2021-03", "김세환", "부회장", "20학번"),
      executive("past-2021-04", "박희선", "부회장", "20학번"),
    ],
  },
  {
    year: 2020,
    executives: [
      executive("past-2020-01", "장현준", "회장", "17학번"),
      executive("past-2020-02", "이시은", "총무", "18학번"),
      executive("past-2020-03", "이경모", "부회장", "19학번"),
    ],
  },
  {
    year: 2019,
    executives: [
      executive("past-2019-01", "신동호", "회장", "15학번"),
      executive("past-2019-02", "전수현", "총무", "18학번"),
      executive("past-2019-03", "김세찬", "부회장", "16학번"),
    ],
  },
  {
    year: 2018,
    executives: [
      executive("past-2018-01", "이인", "회장", "13학번"),
      executive("past-2018-02", "장현준", "총무", "17학번"),
      executive("past-2018-03", "정은서", "부회장", "17학번"),
    ],
  },
  {
    year: 2017,
    executives: [
      executive("past-2017-01", "전민수", "회장", "13학번"),
      executive("past-2017-02", "권준상", "총무", "16학번"),
      executive("past-2017-03", "방소윤", "부회장", "16학번"),
    ],
  },
];

/**
 * 과거 연도 임원진 로스터를 가져온다 (현재 연도는 fetchCurrentRoster가 담당).
 * TODO: Notion API 연동 시 아래 구현을 실제 API 호출로 교체.
 */
export async function fetchPastRosters(): Promise<Roster[]> {
  return PAST_ROSTERS;
}
