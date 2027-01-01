import { z } from "zod";

const executiveSchema = z.object({
  name: z.string(),
  /** 예: "회장", "부회장", "총무", "운영진" */
  role: z.string(),
});

const rosterSchema = z.object({ year: z.number(), executives: z.array(executiveSchema) });

/** 노션 "임원진 명단"에서 공개한 사람만, 최근 연도부터 온다. 첫 번째가 현재 임원진이다. */
export const rostersResponseSchema = z.object({ rosters: z.array(rosterSchema) });

export type Executive = z.infer<typeof executiveSchema>;

/** 한 해의 임원진 명단. */
export type Roster = z.infer<typeof rosterSchema>;
