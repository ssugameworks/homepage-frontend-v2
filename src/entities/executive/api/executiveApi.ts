import { apiGetValidated } from "@/shared/api";
import { type Roster, rostersResponseSchema } from "../model/types";

export async function fetchRosters(): Promise<Roster[]> {
  const { rosters } = await apiGetValidated(
    "/executives",
    rostersResponseSchema,
    "임원진을 불러오지 못했어요"
  );
  return rosters;
}
