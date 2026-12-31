import { apiGetValidated } from "@/shared/api";
import { type SiteSettings, siteSettingsSchema } from "../model/types";

export function fetchSiteSettings(): Promise<SiteSettings> {
  return apiGetValidated("/settings", siteSettingsSchema, "사이트 설정을 불러오지 못했어요");
}
