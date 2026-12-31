import { useQuery } from "@tanstack/react-query";
import { fetchSiteSettings } from "../api/siteSettingsApi";

/** 회비와 계좌, 문의 이메일, 가입 대상. 불러오지 못하면 옛 값으로 대신하지 말고 각 화면에서 알린다. */
export function useSiteSettings() {
  return useQuery({ queryKey: ["site-settings"], queryFn: fetchSiteSettings });
}
