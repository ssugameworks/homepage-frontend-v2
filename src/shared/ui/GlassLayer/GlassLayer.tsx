import { type CSSProperties, lazy, Suspense } from "react";

// glisse는 압축해도 50kB 가까이 되고 장식에만 쓰여서, 첫 화면과 따로 불러온다.
const Glass = lazy(() => import("glisse").then((module) => ({ default: module.Glass })));

const TONE = {
  /** 배경을 그대로 비춘다. 아이콘처럼 굵은 내용에 쓴다. */
  clear: "rgb(255 255 255 / 0.05)",
  /** 어둡게 눌러 준다. 밝은 무늬 위에서도 흰 글자가 읽혀야 할 때 쓴다. */
  dark: "rgb(3 10 28 / 0.42)",
} as const;

export type GlassLayerProps = {
  tone?: keyof typeof TONE;
  /** 유리에 입힐 색. 지정하면 tone 대신 쓴다 */
  tint?: string;
};

// glisse의 CSS는 레이어 밖에 있어 Tailwind 유틸리티보다 우선한다. 덮어쓸 값은 인라인으로 준다.
const GLASS_STYLE = {
  position: "absolute",
  inset: 0,
  zIndex: -1,
  borderRadius: "inherit",
  pointerEvents: "none",
  // 투명도 줄이기 설정에서는 유리 대신 Canvas 색이 깔린다. 흰 글자가 읽히도록 어두운 쪽을 쓴다.
  colorScheme: "dark",
  "--lg-glass-bend": 3.4,
  "--lg-glass-depth": 0.75,
  "--lg-glass-dispersion": 1.4,
  "--lg-rim-shine": 0.55,
} as CSSProperties;

/**
 * 뒤 배경을 굴절시키는 유리 판. 링크나 버튼 안에 넣으면 그 모양대로 배경에 깔린다.
 *
 * - 부모에 `relative isolate`와 모서리 반경이 있어야 한다.
 * - 뒤에 놓인 이미지에 `data-glisse-backdrop=""`을 붙여야 Safari에서도 굴절된다.
 * - 뒤에 이미지가 없는 단색 배경에서는 효과가 거의 보이지 않는다.
 */
export function GlassLayer({ tone = "clear", tint }: GlassLayerProps) {
  const color = TONE[tone];

  return (
    <Suspense
      fallback={
        <span
          aria-hidden
          className="-z-10 pointer-events-none absolute inset-0 rounded-[inherit] backdrop-blur-sm"
          style={{ backgroundColor: tint ?? color }}
        />
      }
    >
      <Glass
        aria-hidden
        variant="clear"
        data-theme="dark"
        tint={tint}
        style={{ ...GLASS_STYLE, "--lg-glass-clear": color } as CSSProperties}
      />
    </Suspense>
  );
}
