import { useQuery } from "@tanstack/react-query";
import { fetchRosters } from "../api/executiveApi";

/** 해마다의 임원진 명단. 최근 연도가 먼저 온다. */
export function useRosters() {
  return useQuery({ queryKey: ["rosters"], queryFn: fetchRosters });
}
