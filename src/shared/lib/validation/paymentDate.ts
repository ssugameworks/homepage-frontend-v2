import dayjs from "dayjs";
import { z } from "zod";

export const paymentDateSchema = z
  .string()
  .trim()
  .regex(/^\d{4}\/\d{2}\/\d{2}$/, "보낸 날짜를 2026/03/02처럼 입력해 주세요")
  .refine(
    (value) => dayjs(value, "YYYY/MM/DD", true).isValid(),
    "없는 날짜예요. 다시 확인해 주세요"
  );

export function formatPaymentDate(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  const year = digits.slice(0, 4);
  const month = digits.slice(4, 6);
  const day = digits.slice(6, 8);
  return [year, month, day].filter(Boolean).join("/");
}

export function isValidPaymentDate(value: string) {
  return paymentDateSchema.safeParse(value).success;
}
