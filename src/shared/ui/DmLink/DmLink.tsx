import { tv } from "tailwind-variants";
import { INSTAGRAM_DM } from "@/shared/config";

const dmLink = tv(
  {
    base: "inline-flex shrink-0 items-center whitespace-nowrap rounded-full transition-colors",
    variants: {
      place: {
        page: "h-10 border border-gray-300 border-solid px-4 font-medium text-body2 text-primary-950 hover:border-primary-600 hover:text-primary-600",
        // 보이는 크기는 작아도 손가락으로 누를 자리는 44px 이상 둔다.
        toast:
          "after:-inset-2 relative h-[31px] bg-black/6 px-3 font-semibold text-[13px] text-primary-700 after:absolute after:content-[''] hover:bg-black/10",
      },
    },
    defaultVariants: { place: "page" },
  },
  { twMerge: false }
);

/** 혼자 풀 수 없는 문제가 생겼을 때 운영진에게 바로 물어보는 링크. 적던 폼이 남도록 새 탭에서 연다. */
export function DmLink({ place }: { place?: "page" | "toast" }) {
  return (
    <a
      href={INSTAGRAM_DM.href}
      target="_blank"
      rel="noopener noreferrer"
      className={dmLink({ place })}
    >
      문의하기
      <span className="sr-only">, Instagram DM이 새 탭에서 열려요</span>
    </a>
  );
}
