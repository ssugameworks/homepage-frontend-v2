import type { ReactNode } from "react";
import { tv } from "tailwind-variants";
import TooltipTail from "@/shared/assets/icons/tooltip-tail.svg";

const bubble = tv(
  {
    slots: {
      base: "flex items-center",
      body: "flex items-center whitespace-nowrap bg-white font-bold text-[#000c1e]/80 leading-normal",
      tailImage: "",
    },
    variants: {
      size: {
        // 잠깐 떴다 사라지는 말풍선이라 filter를 쓰지 않는다. filter 그림자는 사라진 뒤에도 화면에 남을 수 있다.
        sm: {
          body: "min-h-10 rounded-[14px] px-4 py-2 text-[15px] shadow-[0_4px_18px_rgba(0,12,30,0.14)]",
          tailImage: "relative w-7",
        },
        // 그림자는 몸통과 꼬리가 한 덩어리로 보이도록 바깥에서 한 번만 준다.
        lg: {
          base: "drop-shadow-[0_4px_14px_rgba(0,12,30,0.14)]",
          body: "min-h-13.5 gap-1.5 rounded-[18px] px-5.5 py-3 text-[19px]",
        },
      },
      tail: {
        down: { base: "flex-col", tailImage: "-mt-px" },
        up: { base: "flex-col-reverse", tailImage: "-mb-px rotate-180" },
      },
    },
  },
  { twMerge: false }
);

type SpeechBubbleProps = {
  size?: "sm" | "lg";
  /** 꼬리가 가리키는 쪽. */
  tail?: "up" | "down";
  children: ReactNode;
};

/** 꼬리가 달린 흰 말풍선. 위치와 나타나는 움직임은 쓰는 쪽에서 정한다. */
export function SpeechBubble({ size = "lg", tail = "down", children }: SpeechBubbleProps) {
  const { base, body, tailImage } = bubble({ size, tail });
  return (
    <div className={base()}>
      <p className={body()}>{children}</p>
      <img src={TooltipTail} alt="" className={tailImage()} />
    </div>
  );
}
