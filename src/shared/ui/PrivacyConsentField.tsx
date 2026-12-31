import { ArrowUpRight, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "@/shared/config";
import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "./primitives/dialog";

export type PrivacyPolicyItem = readonly [label: string, value: string];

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

/** 좁은 화면에서는 아래에서 올라오고, 넓은 화면에서는 가운데에 뜬다. 내용이 길면 본문만 스크롤된다. */
const consentDialogClass = [
  "flex max-h-[85dvh] flex-col gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-120",
  "max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:max-w-full max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none",
  "max-sm:duration-250 max-sm:data-open:zoom-in-100 max-sm:data-open:slide-in-from-bottom max-sm:data-closed:zoom-out-100 max-sm:data-closed:slide-out-to-bottom",
].join(" ");

/**
 * "동의합니다" 체크박스만 눈에 띄게 두고, 실제 고지 항목(수집 목적/항목/보유기간/국외이전 등)은
 * "내용 보기"를 눌렀을 때만 다이얼로그로 보여준다. 체크 전에 반드시 필요한 정보는
 * 다이얼로그를 통해 확인할 수 있어야 하므로, 체크박스 자체를 가리지는 않는다.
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

  return (
    <div className="flex min-h-14 items-center justify-between gap-3 rounded-2xl border-2 border-gray-200 border-solid pr-4 transition-colors duration-150 has-checked:border-primary-600 has-checked:bg-primary-600/5">
      <Checkbox
        name={name}
        checked={checked}
        onChange={(e) => onCheckedChange(e.target.checked)}
        label={checkboxLabel}
        className="flex-1 self-stretch py-3 pl-4"
      />

      <button
        type="button"
        onClick={() => setDetailOpen(true)}
        aria-label={`${title} 내용 보기`}
        className="h-11 shrink-0 cursor-pointer whitespace-nowrap text-body2 text-gray-700 underline underline-offset-4 hover:text-primary-950"
      >
        내용 보기
      </button>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent
          showCloseButton={false}
          aria-describedby={undefined}
          // 열자마자 맨 아래 링크로 초점이 가서 내용이 밀려 올라가지 않게, 창 자체에 초점을 둔다.
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            (event.currentTarget as HTMLElement).focus();
          }}
          className={consentDialogClass}
        >
          <div className="flex items-center justify-between gap-4 pt-4 pr-3 pl-6 sm:pt-5">
            <DialogTitle className="text-pretty text-xl leading-snug tracking-dense">
              {title}
            </DialogTitle>
            <DialogClose
              aria-label="닫기"
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-700 transition-colors hover:bg-gray-100 hover:text-primary-950"
            >
              <X aria-hidden className="size-5" />
            </DialogClose>
          </div>

          <div className="min-h-0 overflow-y-auto overscroll-contain px-6 pt-4 pb-6">
            <dl className="flex flex-col gap-5">
              {policyItems.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-gray-700 text-sm">{label}</dt>
                  <dd className="mt-1 text-pretty break-keep text-base text-primary-950 leading-relaxed">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            {/* 작성하던 폼을 떠나지 않도록 새 탭에서 연다. */}
            <Link
              to={ROUTES.PRIVACY}
              target="_blank"
              rel="noopener"
              className="mt-6 inline-flex items-center gap-1 text-gray-700 text-sm underline underline-offset-4 hover:text-primary-950"
            >
              개인정보처리방침 전체 보기
              <ArrowUpRight aria-hidden className="size-4" />
              <span className="sr-only">새 탭에서 열려요</span>
            </Link>
          </div>

          <div className="border-gray-200 border-t p-6 pt-4">
            <Button
              size="lg"
              fullWidth
              onClick={() => {
                if (!checked) onCheckedChange(true);
                setDetailOpen(false);
              }}
            >
              {checked ? "확인" : "동의하기"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
