import { queryOptions, useQuery } from "@tanstack/react-query";
import { fetchRosters } from "../api/executiveApi";

export const rostersQuery = queryOptions({ queryKey: ["rosters"], queryFn: fetchRosters });

/** 현재와 역대 임원진. */
export function useRosters() {
  return useQuery(rostersQuery);
}
