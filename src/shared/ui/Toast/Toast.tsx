import type { ReactNode } from "react";
import { Toaster as SonnerToaster, toast } from "sonner";

type ToastOptions = {
  /** 오른쪽에 두는 버튼이나 링크 하나. */
  action?: ReactNode;
};

function AlertIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6 shrink-0">
      <circle cx="12" cy="12" r="10" fill="#ffc31f" />
      <path d="M12 7v5.75" stroke="#000c1e" strokeWidth="2.25" strokeLinecap="round" />
      <circle cx="12" cy="16.5" r="1.35" fill="#000c1e" />
    </svg>
  );
}

/**
 * 토스트가 뜨는 자리. 레이아웃에 한 번만 둔다.
 * 좁은 화면에서는 맨 아래에 있는 버튼을 가리지 않도록 그 위에 띄운다.
 */
export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-center"
      className="[--toast-bottom:calc(6rem+env(safe-area-inset-bottom))] [--width:min(33rem,calc(100vw-3rem))] lg:[--toast-bottom:1.5rem]"
      offset={{ bottom: "var(--toast-bottom)" }}
      mobileOffset={{ bottom: "var(--toast-bottom)", left: 16, right: 16 }}
      visibleToasts={1}
      containerAriaLabel="알림"
    />
  );
}

/**
 * 뒤 화면이 비치는 반투명 재질. 뒤가 하얀 화면이어도 가장자리가 보이도록 얇은 선과 그림자를 함께 준다.
 * 바깥 요소가 투명해지는 동안에는 블러가 꺼지므로, 나타나고 사라지는 투명도는 이 요소에 직접 건다.
 */
const materialClass =
  "border border-black/5 border-solid bg-white/45 shadow-[inset_0_1px_0_rgb(255_255_255/0.8),0_8px_32px_rgb(0_12_30/0.16)] backdrop-blur-lg backdrop-saturate-180 fade-in-0 animate-in duration-300 transition-opacity group-data-[removed=true]/toast:opacity-0";

/** 시간이 지나도 사라지지 않는 토스트를 띄운다. 문제가 풀리면 돌려받은 id로 hideToast를 불러 닫는다. */
export function showToast(message: string, { action }: ToastOptions = {}) {
  return toast.custom(
    () => (
      <div
        className={`pointer-events-auto mx-auto flex w-fit max-w-full items-center min-h-15 gap-2.5 rounded-[30px] py-3.5 ${action ? "pr-3 pl-3.5" : "pr-5 pl-4"} text-[15px] text-primary-950 leading-[1.35] ${materialClass}`}
      >
        <AlertIcon />
        <p className="min-w-0 text-pretty break-keep font-semibold">{message}</p>
        {action ? <div className="ml-1 shrink-0">{action}</div> : null}
      </div>
    ),
    // 알약 옆 빈자리가 뒤의 화면을 누르지 못하게 막지 않도록 한다.
    {
      duration: Number.POSITIVE_INFINITY,
      className: "group/toast pointer-events-none! w-full opacity-100!",
    }
  );
}

export function hideToast(id: string | number) {
  toast.dismiss(id);
}
