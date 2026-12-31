import { apiPost } from "@/shared/api";
import type { RegisterForm } from "../model/types";

export async function submitRegisterForm(values: RegisterForm): Promise<void> {
  const { turnstileToken, isEligible: _isEligible, ...rest } = values;
  await apiPost("/register/submit", { ...rest, turnstileToken }, "가입 신청을 보내지 못했어요");
}
