import { useStore } from "@tanstack/react-form";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { type SiteSettings, useSiteSettings } from "@/entities/site-setting";
import {
  BasicInfoStep,
  ConsentStep,
  canProceedBasicInfo,
  canProceedConsent,
  canProceedMembership,
  canProceedPaymentDate,
  canProceedPaymentInfo,
  canProceedStudentId,
  MembershipStep,
  MILITARY_LEAVE,
  membershipTarget,
  PaymentDateStep,
  PaymentInfoStep,
  type RegisterFormApi,
  StudentIdStep,
  submitRegisterForm,
  useRegisterForm,
} from "@/features/register";
import { ROUTES } from "@/shared/config";
import { Button, FormNotice } from "@/shared/ui";
import { FormWizard, formColumnClass, type StepDefinition } from "@/shared/ui/form-wizard";
import { showToast } from "@/shared/ui/Toast";

const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string;

/** 가입 대상에 따라 첫 질문이 달라지므로, 설정을 읽은 뒤에 폼을 연다. */
export default function RegisterPage() {
  const { data: settings, isPending, refetch } = useSiteSettings();

  if (isPending) {
    return (
      <div className={formColumnClass}>
        <div role="status" aria-label="가입 화면을 불러오고 있어요" className="pt-20">
          <div className="skeleton h-9 w-3/4 rounded-md" />
          <div className="skeleton mt-8 h-40 rounded-2xl" />
        </div>
      </div>
    );
  }
  if (!settings) {
    return (
      <div className={formColumnClass}>
        <FormNotice
          title="가입 화면을 불러오지 못했어요"
          description="인터넷 연결을 확인하고 다시 불러와 주세요."
        />
        <Button size="lg" onClick={() => refetch()}>
          다시 불러오기
        </Button>
      </div>
    );
  }
  return <RegisterWizard membership={settings.membership} />;
}

function RegisterWizard({ membership }: Pick<SiteSettings, "membership">) {
  // 적는 도중에 설정이 바뀌어도 단계가 밀리지 않도록, 폼을 열 때의 값을 끝까지 쓴다.
  const [limited] = useState(membership === "all" ? null : membership);
  const navigate = useNavigate();
  const form = useRegisterForm();
  const paymentStatus = useStore(form.store, (state) => state.values.paymentStatus);
  const isEligible = useStore(form.store, (state) => state.values.isEligible);

  const steps: StepDefinition<RegisterFormApi>[] = [
    ...(limited
      ? [
          {
            id: "membership",
            render: (f) => <MembershipStep form={f} membership={limited} />,
            canProceed: canProceedMembership,
            incompleteMessage:
              isEligible === false
                ? `${membershipTarget(limited)} 학생만 가입할 수 있어요`
                : "둘 중 하나를 골라 주세요",
          } satisfies StepDefinition<RegisterFormApi>,
        ]
      : []),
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
  ];

  return (
    <FormWizard
      form={form}
      steps={steps}
      submitErrorTitle="가입 신청을 보내지 못했어요"
      storageKey="register-form"
      title="게임웍스 가입"
      captchaSiteKey={TURNSTILE_SITE_KEY}
      onSubmit={(token) => submitRegisterForm(form.state.values, token)}
      onSubmitted={() => {
        navigate(ROUTES.ACTIVITIES);
        // 다음에 무슨 일이 생기는지 알려 주는 말이라 직접 닫을 때까지 남긴다.
        showToast("가입을 신청했어요. 확인한 뒤 단체 카톡방에 초대할게요", {
          tone: "success",
          closable: true,
        });
      }}
      onExit={() => navigate(ROUTES.HOME)}
    />
  );
}
