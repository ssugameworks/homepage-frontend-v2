export type RegisterForm = {
  /** 가입 대상인지. 전체를 모집하지 않을 때만 묻는다. 답하기 전이거나 묻지 않으면 null. */
  isEligible: boolean | null;
  name: string;
  phone: string;
  studentId: string;
  privacyConsent: boolean;
  overseasTransferConsent: boolean;
  paymentStatus: string | null;
  paymentDate: string;
  turnstileToken: string;
};
