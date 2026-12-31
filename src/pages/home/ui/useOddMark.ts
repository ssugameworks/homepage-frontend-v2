import { type RefObject, useEffect, useState } from "react";

const ODD_ORDER = ["development", "design", "planning", "game"] as const;

export type OddMark = (typeof ODD_ORDER)[number];

/** 화면에 들어오고 처음 이상해질 때까지. 그냥 지나치는 사람은 모를 만큼 뒤에 둔다. */
const FIRST_DELAY_MS = 5000;
/** home.css의 펜과 게임패드 움직임 길이와 같아야 중간에 끊기지 않는다. */
const ODD_MS = 2600;
const REST_MS = 5000;

/**
 * 이스터에그. 이 영역을 한동안 보고 있으면 그림이 한 종류씩 돌아가며 잠깐 이상해진다.
 * 화면에서 벗어나면 멈추고 처음부터 다시 센다. 움직임을 줄인 환경에서는 아무 일도 없다.
 */
export function useOddMark(ref: RefObject<HTMLElement | null>): OddMark | null {
  const [oddMark, setOddMark] = useState<OddMark | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let turn = 0;

    const stop = () => {
      clearTimeout(timer);
      timer = undefined;
      setOddMark(null);
    };
    const wait = (delay: number) => {
      timer = setTimeout(() => {
        setOddMark(ODD_ORDER[turn % ODD_ORDER.length] ?? null);
        turn += 1;
        timer = setTimeout(() => {
          setOddMark(null);
          wait(REST_MS);
        }, ODD_MS);
      }, delay);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        stop();
        if (entry?.isIntersecting) wait(FIRST_DELAY_MS);
      },
      { threshold: 0.5 }
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [ref]);

  return oddMark;
}
