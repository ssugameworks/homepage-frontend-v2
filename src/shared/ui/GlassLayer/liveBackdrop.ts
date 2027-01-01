/** Safari와 iOS의 모든 브라우저. glisse가 쓰는 판별식과 같아야 한다. */
const isWebKit =
  typeof navigator !== "undefined" &&
  /AppleWebKit\//.test(navigator.userAgent) &&
  !/Chrom(?:e|ium)\//.test(navigator.userAgent);

/**
 * 유리 뒤에 놓인 본문이나 이미지에 펼쳐 넣으면, Safari에서도 유리가 그것을 굴절시킨다.
 * 본문 전체에 넣은 것은 본문 안의 유리에 적용되지 않으니, 떠 있는 유리는 본문 밖에 그려야 한다.
 *
 * Chromium은 화면을 바로 굴절시키므로 표시하지 않는다. 이미지에 표시하면 유리가 그 이미지만
 * 다시 그려 덮어서, 이미지 위에 놓인 글자가 유리 안에서 사라진다.
 */
export const LIVE_BACKDROP_PROPS = {
  "data-live-backdrop": "",
  ...(isWebKit && { "data-glisse-backdrop": "" }),
};

/** 빌드할 때는 브라우저를 모르므로, 미리 그린 화면을 이어받기 전에 Safari용 표시를 채운다. */
export function markLiveBackdrops(root: HTMLElement) {
  if (!isWebKit) return;
  for (const element of root.querySelectorAll("[data-live-backdrop]")) {
    element.setAttribute("data-glisse-backdrop", "");
  }
}
