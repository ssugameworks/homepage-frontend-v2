/** 좁은 화면에서는 아래에서 올라오고, 넓은 화면에서는 가운데에 뜬다. 내용이 길면 본문만 스크롤된다. */
export const sheetDialogClass = [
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

export const sheetDialogOverlayClass =
  "data-open:duration-300 data-closed:duration-200 max-sm:data-closed:duration-300";
