import { useQuery } from "@tanstack/react-query";
import { fetchCurrentRoster } from "../api/executiveApi";

/** 현재 임원진 명단과 그 명단의 연도를 불러온다. */
export function useCurrentRoster() {
  const { data, isLoading } = useQuery({
    queryKey: ["currentRoster"],
    queryFn: fetchCurrentRoster,
  });

  return { currentRoster: data, isLoading };
}
