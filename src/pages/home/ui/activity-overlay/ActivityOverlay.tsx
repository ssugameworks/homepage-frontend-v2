import { cn } from "cn";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { IconArrowRight } from "@/shared/assets";
import { ROUTES } from "@/shared/config";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  sheetDialogClass,
  sheetDialogOverlayClass,
} from "@/shared/ui";
import type { ActivityOverlay as ActivityOverlayData } from "./types";
import { OVERLAY_VARIANT_RENDERERS } from "./variantRenderers";

type Props = {
  /** 없으면 닫힌다. */
  overlay: ActivityOverlayData | undefined;
  onClose: () => void;
};

/** 활동을 누르면 열리는 상세 창. 자료가 등록된 활동은 설명 아래에 사진이나 수상작이 이어진다. */
export function ActivityOverlay({ overlay, onClose }: Props) {
  // 닫히는 움직임이 끝날 때까지 보던 내용을 남겨 둔다.
  const [shown, setShown] = useState(overlay);
  if (overlay && overlay !== shown) setShown(overlay);

  // 창을 연 버튼이 Radix의 Trigger가 아니라서, 닫을 때 초점을 직접 돌려준다.
  const openerRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (overlay) return;
    const remember = (event: MouseEvent) => {
      openerRef.current = (event.target as HTMLElement).closest("button");
    };
    document.addEventListener("click", remember, true);
    return () => document.removeEventListener("click", remember, true);
  }, [overlay]);

  return (
    <Dialog open={overlay !== undefined} onOpenChange={(open) => !open && onClose()}>
      {shown ? (
        <DialogContent
          showCloseButton={false}
          overlayClassName={sheetDialogOverlayClass}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            (event.currentTarget as HTMLElement).focus();
          }}
          onCloseAutoFocus={() => openerRef.current?.focus({ preventScroll: true })}
          className={cn(
            sheetDialogClass,
            shown.cover && "sm:max-w-180",
            shown.variant && "lg:max-w-220"
          )}
        >
          <div className="flex items-start justify-between gap-4 pt-5 pr-3 pl-6 sm:pt-6 sm:pr-4 sm:pl-8">
            <DialogTitle className="pt-1.5 text-3xl text-primary-950 leading-tight tracking-dense">
              {shown.title}
            </DialogTitle>
            <DialogClose
              aria-label="닫기"
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-700 transition-colors hover:bg-gray-100 hover:text-primary-950"
            >
              <X aria-hidden className="size-5" />
            </DialogClose>
          </div>

          <div className="home-overlay-scroll min-h-0 overflow-y-auto overscroll-contain px-6 pt-2 pb-6 sm:px-8 sm:pb-8">
            <DialogDescription className="font-medium text-primary-950 text-subheading">
              {shown.headline}
            </DialogDescription>
            <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:gap-8">
              {shown.cover ? (
                <img
                  src={shown.cover.src}
                  alt={shown.cover.alt}
                  className="h-auto w-40 shrink-0 self-start rounded-2xl sm:w-64"
                />
              ) : null}
              <ul className="flex flex-col gap-2">
                {shown.points.map((point) => (
                  <li
                    key={point}
                    className="text-pretty break-keep text-body1 text-gray-700 leading-relaxed"
                  >
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            {shown.variant ? (
              <div className="mt-8 flex flex-col gap-8 lg:mt-10 lg:gap-12">
                {OVERLAY_VARIANT_RENDERERS[shown.variant](shown)}
              </div>
            ) : null}

            <Link
              to={ROUTES.ACTIVITIES}
              className="mt-6 inline-flex min-h-11 items-center gap-2 font-medium text-body1 text-primary-600 underline-offset-4 hover:underline"
            >
              신청할 수 있는 활동 보기
              <IconArrowRight aria-hidden className="-rotate-90" />
            </Link>
          </div>
        </DialogContent>
      ) : null}
    </Dialog>
  );
}
