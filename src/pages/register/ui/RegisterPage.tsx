import { useStore } from "@tanstack/react-form";
import { useNavigate } from "react-router-dom";
import {
  BasicInfoStep,
  ConsentStep,
  canProceedBasicInfo,
  canProceedConsent,
  canProceedPaymentDate,
  canProceedPaymentInfo,
  canProceedStudentId,
  MILITARY_LEAVE,
  PaymentDateStep,
  PaymentInfoStep,
  type RegisterFormApi,
  StudentIdStep,
  submitRegisterForm,
  useRegisterForm,
} from "@/features/register";
import { ROUTES } from "@/shared/config";
import {
  CompleteStep,
  createCaptchaStep,
  FormWizard,
  type StepDefinition,
} from "@/shared/ui/form-wizard";

const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string;

export default function RegisterPage() {
  const navigate = useNavigate();
  const form = useRegisterForm();
  const paymentStatus = useStore(form.store, (state) => state.values.paymentStatus);

  const steps: StepDefinition<RegisterFormApi>[] = [
    {
      id: "consent",
      render: (f) => <ConsentStep form={f} />,
      canProceed: canProceedConsent,
      incompleteMessage: "두 항목에 모두 동의해야 가입할 수 있어요",
    },
    {
      id: "basic-info",
      render: (f) => <BasicInfoStep form={f} />,
      canProceed: canProceedBasicInfo,
    },
    {
      id: "student-id",
      render: (f) => <StudentIdStep form={f} />,
      canProceed: canProceedStudentId,
    },
    {
      id: "payment-info",
      render: (f) => <PaymentInfoStep form={f} />,
      canProceed: canProceedPaymentInfo,
      incompleteMessage: "둘 중 하나를 골라 주세요",
    },
    // 군휴학생은 회비가 면제되므로 납부 날짜를 물어볼 필요가 없다.
    ...(paymentStatus === MILITARY_LEAVE
      ? []
      : [
          {
            id: "payment-date",
            render: (f) => <PaymentDateStep form={f} />,
            canProceed: canProceedPaymentDate,
          } satisfies StepDefinition<RegisterFormApi>,
        ]),
    createCaptchaStep<RegisterFormApi>(TURNSTILE_SITE_KEY),
  ];

  return (
    <FormWizard
      form={form}
      steps={steps}
      submitErrorTitle="가입 신청을 보내지 못했어요"
      storageKey="register-form"
      title="게임웍스 가입"
      completeSlot={
        <CompleteStep title="가입을 신청했어요" subtitle="함께하는 순간을 기대하고 있을게요" />
      }
      completeLabel="활동 보러 가기"
      onComplete={() => submitRegisterForm(form.state.values)}
      onFinish={() => navigate(ROUTES.ACTIVITIES)}
      onExit={() => navigate(ROUTES.HOME)}
    />
  );
}
