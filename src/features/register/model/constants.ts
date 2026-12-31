import type { RegisterForm } from "./types";

export const INITIAL_REGISTER_FORM: RegisterForm = {
  isEligible: null,
  name: "",
  phone: "",
  studentId: "",
  privacyConsent: false,
  overseasTransferConsent: false,
  paymentStatus: null,
  paymentDate: "",
  turnstileToken: "",
};

export const PAYMENT_COMPLETED = "입금 완료 했습니다";
export const MILITARY_LEAVE = "군휴학생입니다";
