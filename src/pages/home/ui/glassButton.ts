import { tv } from "tailwind-variants";

/** 히어로처럼 이미지 위에 놓이는 유리 버튼. 배경은 안에 넣는 GlassLayer가 그린다. */
export const glassButtonClass = tv({
  base: "relative isolate inline-flex cursor-pointer items-center justify-center rounded-full border-0 shadow-[0_12px_40px_rgba(0,0,0,0.28)]",
  variants: {
    /**
     * 왼쪽에서 오른쪽으로 차오르는 hover.
     * scaleX로 채우면 둥근 모서리까지 눌리고 Safari에서는 overflow-hidden도 깨져서,
     * clip-path로 드러나는 폭만 바꾼다.
     */
    sweep: {
      true: [
        "overflow-hidden before:absolute before:inset-0 before:bg-[rgba(179,203,247,0.95)]",
        "before:[clip-path:inset(0_100%_0_0)] before:transition-[clip-path] before:duration-300 before:ease-out",
        "hover:before:[clip-path:inset(0_0%_0_0)] focus-visible:before:[clip-path:inset(0_0%_0_0)] motion-reduce:before:transition-none",
      ],
    },
  },
});
