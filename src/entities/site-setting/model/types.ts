import { z } from "zod";

/** 노션 "사이트 설정"에서 오는 값. 비었거나 잘못된 항목은 서버가 null로 준다. */
export const siteSettingsSchema = z.object({
  payment: z
    .object({
      amount: z.number(),
      bank: z.string(),
      accountNumber: z.string(),
      accountHolder: z.string(),
    })
    .nullable(),
  contactEmail: z.string().nullable(),
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;
