import type { RegisterFormApi } from "@/features/register";
import { OVERSEAS_RECIPIENTS } from "@/shared/config";
import { PrivacyConsentField } from "@/shared/ui";
import { StepHeading } from "@/shared/ui/form-wizard";
import type { RegisterForm } from "../../model/types";

const POLICY_ITEMS = [
  ["개인정보 관리 책임", "게임웍스 회장"],
  ["수집 항목", "이름, 학번, 전화번호, 입금 여부, 납부 날짜"],
  [
    "수집 및 이용 목적",
    "해당 기수 게임웍스 회비 납부자 확인, 단체 카카오톡방 초대 및 회원 대상 개별 연락",
  ],
  ["개인정보 보유 및 이용기간", "졸업하거나 탈퇴할 때까지"],
  ["동의 거부 권리 및 불이익", "동의를 거부할 권리가 있으며, 거부 시 회원 가입 신청이 제한됩니다"],
] as const;

// 가입 정보는 Cloudflare를 거쳐 Notion에 저장된다. 둘 다 미국 회사라 실제로 국외로 이전되므로,
// 수집·이용과 나눠 따로 동의를 받는다(개인정보 보호법 제28조의8).
const OVERSEAS_TRANSFER_ITEMS = [
  ["이전되는 항목", "이름, 학번, 전화번호, 입금 여부, 납부 날짜, 접속 IP"],
  ["이전받는 자", OVERSEAS_RECIPIENTS],
  ["이전되는 국가", "미국"],
  ["이전 일시 및 방법", "가입 신청 시 네트워크를 통해 실시간 전송"],
  [
    "이용목적 및 보유기간",
    "Notion은 회원 관리를 위해 졸업하거나 탈퇴할 때까지 보관하고, Cloudflare는 사이트 운영과 자동 제출 방지에만 이용합니다",
  ],
  [
    "동의 거부 권리 및 불이익",
    "동의를 거부할 권리가 있으나, 회원 정보를 보관하는 데 꼭 필요해서 거부 시 가입 신청이 제한됩니다. 이미 동의했다면 문의 페이지의 이메일로 철회할 수 있습니다",
  ],
] as const;

export function ConsentStep({ form }: { form: RegisterFormApi }) {
  return (
    <div className="flex flex-col gap-8">
      <StepHeading
        title="개인정보 이용에 동의해 주세요"
        description="두 항목 모두 동의가 필요해요"
      />

      <div className="flex flex-col gap-3">
        <form.Field name="privacyConsent">
          {(field) => (
            <PrivacyConsentField
              policyItems={POLICY_ITEMS}
              checked={field.state.value}
              onCheckedChange={field.handleChange}
            />
          )}
        </form.Field>

        <form.Field name="overseasTransferConsent">
          {(field) => (
            <PrivacyConsentField
              title="개인정보 국외 이전 동의"
              checkboxLabel="개인정보 국외 이전에 동의합니다"
              name="overseasTransferConsent"
              policyItems={OVERSEAS_TRANSFER_ITEMS}
              checked={field.state.value}
              onCheckedChange={field.handleChange}
            />
          )}
        </form.Field>
      </div>
    </div>
  );
}

export function canProceedConsent(form: RegisterForm) {
  return form.privacyConsent === true && form.overseasTransferConsent === true;
}
