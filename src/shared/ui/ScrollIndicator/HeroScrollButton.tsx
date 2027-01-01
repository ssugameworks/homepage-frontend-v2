import { ChevronDown } from "lucide-react";
import { smoothScrollTo } from "@/shared/lib";

/**
 * 모바일의 첫 화면 아래에 놓는 화살표. md 이상에서는 ScrollIndicator가 대신한다.
 * 고정하지 않고 첫 화면 안에 두어, 스크롤하면 함께 사라진다. 부모가 relative여야 한다.
 */
export function HeroScrollButton() {
  return (
    <button
      type="button"
      onClick={() => smoothScrollTo(window.innerHeight)}
      aria-label="아래로 스크롤"
      className="-translate-x-1/2 absolute bottom-5 left-1/2 flex cursor-pointer items-center justify-center border-0 bg-transparent p-2 md:hidden"
    >
      <ChevronDown className="block size-9 animate-bounce text-gray-200 motion-reduce:animate-none" />
    </button>
  );
}
