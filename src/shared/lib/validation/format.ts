import { z } from "zod";

/** 010 + 8자리 (총 11자리 숫자) */
export const phoneSchema = z
  .string()
  .transform((phone) => phone.replace(/\D/g, ""))
  .pipe(z.string().regex(/^010\d{8}$/, "010으로 시작하는 휴대폰 번호 11자리를 입력해 주세요"));

export const urlSchema = z
  .string()
  .trim()
  .refine(
    (url) => {
      try {
        const parsed = new URL(url);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "https://로 시작하는 주소를 입력해 주세요" }
  );

export const emailSchema = z
  .string()
  .trim()
  .pipe(z.email("이메일 주소를 name@example.com처럼 입력해 주세요"));

export function isValidPhone(phone: string) {
  return phoneSchema.safeParse(phone).success;
}

export function isValidUrl(url: string) {
  return urlSchema.safeParse(url).success;
}

export function isValidEmail(email: string) {
  return emailSchema.safeParse(email).success;
}
