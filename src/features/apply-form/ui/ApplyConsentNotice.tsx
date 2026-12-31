import { useState } from "react";
import { OVERSEAS_RECIPIENTS } from "@/shared/config";
import { PrivacyPolicyDialog, type PrivacyPolicyItem } from "@/shared/ui";
import type { NotionFormSchema } from "../model/types";

function PolicyLink({
  label,
  title,
  policyItems,
  disabled,
}: {
  label: string;
  title: string;
  policyItems: readonly PrivacyPolicyItem[];
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(true)}
        className="cursor-pointer py-1 text-primary-950 underline underline-offset-4 hover:text-primary-600 disabled:cursor-default"
      >
        {label}
      </button>
      <PrivacyPolicyDialog
        title={title}
        policyItems={policyItems}
        agreed
        open={open}
        onOpenChange={setOpen}
        onConfirm={() => setOpen(false)}
      />
    </>
  );
}

/**
 * 신청하기를 누르면 동의한 것으로 본다는 안내. 동의 단계가 따로 없으므로 반드시 신청하기 버튼 바로 위에 둔다.
 * 수집 항목은 활동마다 달라서, 질문을 불러오기 전에는 내용을 열 수 없다.
 */
export function ApplyConsentNotice({ schema }: { schema: NotionFormSchema | null }) {
  const collectedItems = ["학번", ...(schema?.fields ?? []).map((field) => field.label)].join(", ");

  const policyItems = [
    ["개인정보 관리 책임", "게임웍스 회장"],
    ["수집 항목", collectedItems],
    ["수집 및 이용 목적", `${schema?.title} 참가 신청 접수, 회원 여부 확인 및 결과 안내`],
    ["개인정보 보유 및 이용기간", "활동이 끝난 뒤 6개월까지"],
    [
      "동의 거부 권리 및 불이익",
      "동의를 거부할 권리가 있으며, 거부 시 해당 활동 신청이 제한됩니다",
    ],
  ] as const;

  // 근거와 고지 항목은 개인정보처리방침 5항에도 똑같이 공개한다.
  // 신청 정보는 Cloudflare를 거쳐 Notion에 저장된다. 둘 다 미국 회사라 실제로 국외로 이전된다.
  const overseasTransferItems = [
    ["이전되는 항목", `${collectedItems}, 접속 IP`],
    ["이전받는 자", OVERSEAS_RECIPIENTS],
    ["이전되는 국가", "미국"],
    ["이전 일시 및 방법", "활동 신청 시 네트워크를 통해 실시간 전송"],
    [
      "이용목적 및 보유기간",
      "Notion은 활동 신청 관리를 위해 활동이 끝난 뒤 6개월까지 보관하고, Cloudflare는 사이트 운영과 자동 제출 방지에만 이용합니다",
    ],
    [
      "동의 거부 권리 및 불이익",
      "동의를 거부할 권리가 있으나, 신청 정보를 보관하는 데 꼭 필요해서 거부 시 활동 신청이 제한됩니다. 이미 동의했다면 문의 페이지의 이메일로 철회할 수 있습니다",
    ],
  ] as const;

  return (
    <p className="mb-1 text-pretty break-keep text-center text-body2 text-gray-700">
      신청하면{" "}
      <PolicyLink
        label="개인정보 이용"
        title="개인정보 수집 및 이용"
        policyItems={policyItems}
        disabled={!schema}
      />
      과{" "}
      <PolicyLink
        label="국외 이전"
        title="개인정보 국외 이전"
        policyItems={overseasTransferItems}
        disabled={!schema}
      />
      에 동의하게 돼요
    </p>
  );
}
