import { ArrowUpRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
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
  // 열 때는 빠르게 나와 부드럽게 멈추고, 닫을 때는 더 짧게 물러난다.
  "ease-[cubic-bezier(0.32,0.72,0,1)] data-open:duration-300 data-closed:duration-200",
  "sm:data-open:slide-in-from-bottom-4 sm:data-closed:slide-out-to-bottom-2",
  "max-sm:data-open:duration-450 max-sm:data-open:zoom-in-100 max-sm:data-open:slide-in-from-bottom",
  "max-sm:data-closed:duration-300 max-sm:data-closed:zoom-out-100 max-sm:data-closed:slide-out-to-bottom",
  "motion-safe:max-sm:data-open:fade-in-100 motion-safe:max-sm:data-closed:fade-out-100",
  // 동작 줄이기를 켠 기기에서는 움직이지 않고 서서히 나타나기만 한다.
  "motion-reduce:[--tw-enter-scale:1]! motion-reduce:[--tw-enter-translate-y:0]! motion-reduce:[--tw-exit-scale:1]! motion-reduce:[--tw-exit-translate-y:0]!",
].join(" ");

const consentOverlayClass =
  "data-open:duration-300 data-closed:duration-200 max-sm:data-closed:duration-300";

type ConsentDetailProps = {
  policyItems: readonly PrivacyPolicyItem[];
  /** 이미 동의한 내용을 다시 보는 중이면 true. */
  agreed: boolean;
  onConfirm: () => void;
};

/** 고지 내용과 동의 버튼. 내용이 화면보다 길면 끝까지 내려야 동의할 수 있다. */
function ConsentDetail({ policyItems, agreed, onConfirm }: ConsentDetailProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const [reachedEnd, setReachedEnd] = useState(false);
  const canConfirm = agreed || reachedEnd;

  useEffect(() => {
    if (!endRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setReachedEnd(true);
      },
      // 소수점 단위로 덜 내려가도 끝까지 본 것으로 친다.
      { root: scrollerRef.current, rootMargin: "0px 0px 8px 0px" }
    );
    observer.observe(endRef.current);
    return () => observer.disconnect();
  }, []);

  const showMore = () => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scroller.scrollBy({
      top: scroller.clientHeight * 0.8,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <>
      <div ref={scrollerRef} className="min-h-0 overflow-y-auto overscroll-contain px-6 pt-4 pb-6">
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
        <div ref={endRef} aria-hidden className="h-px" />
      </div>

      <div className="border-gray-200 border-t p-6 pt-4">
        <Button
          size="lg"
          fullWidth
          variant={canConfirm ? "primary" : "outline"}
          onClick={canConfirm ? onConfirm : showMore}
        >
          {agreed ? "확인" : canConfirm ? "동의하기" : "아래로 더 보기"}
        </Button>
      </div>
    </>
  );
}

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
  const openerRef = useRef<HTMLElement | null>(null);
  const [agreedOnOpen, setAgreedOnOpen] = useState(false);

  const openDetail = () => {
    openerRef.current = document.activeElement as HTMLElement | null;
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

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent
          showCloseButton={false}
          overlayClassName={consentOverlayClass}
          aria-describedby={undefined}
          // 열자마자 맨 아래 링크로 초점이 가서 내용이 밀려 올라가지 않게, 창 자체에 초점을 둔다.
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            (event.currentTarget as HTMLElement).focus();
          }}
          // 창을 연 버튼이 Radix의 Trigger가 아니라서, 닫을 때 초점을 직접 돌려준다.
          onCloseAutoFocus={() => openerRef.current?.focus({ preventScroll: true })}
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

          <ConsentDetail
            policyItems={policyItems}
            agreed={agreedOnOpen}
            onConfirm={() => {
              if (!checked) onCheckedChange(true);
              setDetailOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
