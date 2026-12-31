/** glisse가 유리의 굴절 필터를 적어 두는 속성. Chromium에서만 쓴다. */
const LENS_PROPERTY = "--lg-filter";

/**
 * 유리가 커지는 동안에도 굴절이 끊기지 않게 한다. Glass의 ref로 넘긴다.
 *
 * glisse는 유리가 커지면 필터를 지웠다가 크기가 멈춘 뒤에 다시 만든다. 그 사이 0.4초쯤 유리가
 * 색만 남는다. 마지막 필터를 부모에 적어 두면, 유리에서 지워져도 부모 것을 물려받는다.
 */
export function keepLensWhileGrowing(glass: HTMLElement | null) {
  const parent = glass?.parentElement;
  if (!glass || !parent) return;

  const keep = () => {
    const lens = glass.style.getPropertyValue(LENS_PROPERTY);
    if (lens && lens !== parent.style.getPropertyValue(LENS_PROPERTY)) {
      parent.style.setProperty(LENS_PROPERTY, lens);
    }
  };
  keep();
  const observer = new MutationObserver(keep);
  observer.observe(glass, { attributes: true, attributeFilter: ["style"] });
  return () => {
    observer.disconnect();
    parent.style.removeProperty(LENS_PROPERTY);
  };
}
