import { ArrowUpRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "@/shared/config";
import { Button } from "./Button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "./primitives/dialog";
import { sheetDialogClass, sheetDialogOverlayClass } from "./sheetDialog";

export type PrivacyPolicyItem = readonly [label: string, value: string];

type ConsentDetailProps = {
  policyItems: readonly PrivacyPolicyItem[];
  /** 동의를 받지 않고 내용만 보여 줄 때 true. 이미 동의한 내용을 다시 볼 때도 그렇다. */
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
              <dd className="mt-1 whitespace-pre-line text-pretty break-keep text-base text-primary-950 leading-relaxed">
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

type PrivacyPolicyDialogProps = ConsentDetailProps & {
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** 개인정보 고지 항목을 보여 주는 창. */
export function PrivacyPolicyDialog({
  title,
  policyItems,
  agreed,
  open,
  onOpenChange,
  onConfirm,
}: PrivacyPolicyDialogProps) {
  const openerRef = useRef<HTMLElement | null>(null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        overlayClassName={sheetDialogOverlayClass}
        aria-describedby={undefined}
        // 열자마자 맨 아래 링크로 초점이 가서 내용이 밀려 올라가지 않게, 창 자체에 초점을 둔다.
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          openerRef.current = document.activeElement as HTMLElement | null;
          (event.currentTarget as HTMLElement).focus();
        }}
        // 창을 연 버튼이 Radix의 Trigger가 아니라서, 닫을 때 초점을 직접 돌려준다.
        onCloseAutoFocus={() => openerRef.current?.focus({ preventScroll: true })}
        className={sheetDialogClass}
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

        <ConsentDetail policyItems={policyItems} agreed={agreed} onConfirm={onConfirm} />
      </DialogContent>
    </Dialog>
  );
}
