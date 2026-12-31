/** Safari와 iOS의 모든 브라우저. glisse가 쓰는 판별식과 같아야 한다. */
const isWebKit =
  /AppleWebKit\//.test(navigator.userAgent) && !/Chrom(?:e|ium)\//.test(navigator.userAgent);

/**
 * 스크롤되는 본문에 펼쳐 넣으면, 그 위에 떠 있는 유리가 본문을 실시간으로 굴절시킨다.
 *
 * Chromium은 화면을 바로 굴절시키므로 필요 없고, 표시하면 오히려 본문 전체에 필터가 걸린다.
 * 본문 안에 있는 유리에는 적용되지 않으니, 떠 있는 유리는 본문 밖에 그려야 한다.
 */
export const LIVE_BACKDROP_PROPS = isWebKit ? { "data-glisse-backdrop": "" } : {};
