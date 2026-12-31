import { useState } from "react";
import { Checkbox } from "./Checkbox";
import { PrivacyPolicyDialog, type PrivacyPolicyItem } from "./PrivacyPolicyDialog";

type PrivacyConsentFieldProps = {
  /** 다이얼로그 제목. 기본값은 일반적인 "개인정보 수집 및 이용 동의". */
  title?: string;
  /** 체크박스 라벨. 국외이전 동의처럼 별도 섹션으로 쓸 때 문구를 다르게 줄 수 있다. */
  checkboxLabel?: string;
  /** 체크박스 name. 한 화면에 이 컴포넌트를 두 번 이상 쓸 때(예: 수집 동의 + 국외이전 동의) 겹치지 않게 지정한다. */
  name?: string;
  policyItems: readonly PrivacyPolicyItem[];
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

/**
 * 실제 고지 항목(수집 목적/항목/보유기간/국외이전 등)을 본 뒤에만 동의할 수 있는 체크박스.
 * 체크하려고 누르면 바로 체크되지 않고 내용이 열리며, 그 안에서 동의해야 체크된다. 해제는 바로 된다.
 */
export function PrivacyConsentField({
  title = "개인정보 수집 및 이용 동의",
  checkboxLabel = "개인정보 수집 및 이용에 동의합니다",
  name = "privacyConsent",
  policyItems,
  checked,
  onCheckedChange,
}: PrivacyConsentFieldProps) {
  const [detailOpen, setDetailOpen] = useState(false);
  // 동의하자마자 checked가 바뀌므로, 닫히는 동안 버튼 글자가 바뀌지 않게 열 때의 상태를 쓴다.
  const [agreedOnOpen, setAgreedOnOpen] = useState(false);

  const openDetail = () => {
    setAgreedOnOpen(checked);
    setDetailOpen(true);
  };

  return (
    <div className="flex min-h-14 items-center justify-between gap-3 rounded-2xl border-2 border-gray-200 border-solid pr-4 transition-colors duration-150 has-checked:border-primary-600 has-checked:bg-primary-600/5">
      <Checkbox
        name={name}
        checked={checked}
        onChange={() => (checked ? onCheckedChange(false) : openDetail())}
        label={checkboxLabel}
        className="flex-1 self-stretch py-3 pl-4"
      />

      <button
        type="button"
        onClick={openDetail}
        aria-label={`${title} 내용 보기`}
        className="h-11 shrink-0 cursor-pointer whitespace-nowrap text-body2 text-gray-700 underline underline-offset-4 hover:text-primary-950"
      >
        내용 보기
      </button>

      <PrivacyPolicyDialog
        title={title}
        policyItems={policyItems}
        agreed={agreedOnOpen}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onConfirm={() => {
          if (!checked) onCheckedChange(true);
          setDetailOpen(false);
        }}
      />
    </div>
  );
}
