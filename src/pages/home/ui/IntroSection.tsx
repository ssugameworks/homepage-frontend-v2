import { useCallback, useEffect, useRef, useState } from "react";
import { sectionColumnClass } from "./section";

const WORDS = ["기획", "디자인", "개발"] as const;

/** 단어 유지 0.9초 + 전환 0.35초 (Figma 노트: 유지 0.8~1.0s / 전환 0.3~0.4s) */
const HOLD_MS = 900;
const TRANSITION_MS = 350;

/** 게임웍스에서 하는 일 한 문장. 히어로 다음으로 크게 보인다. */
export function IntroSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const wordsRef = useRef<HTMLSpanElement | null>(null);
  const [highlight, setHighlight] = useState({ x: 0, w: 0 });

  /** 활성 단어의 위치·너비를 재서 하이라이트 클립 범위로 넘김 */
  const measure = useCallback(() => {
    const container = wordsRef.current;
    const word = container?.children[activeIndex] as HTMLElement | undefined;
    if (!container || !word) return;

    setHighlight({ x: word.offsetLeft, w: word.offsetWidth });
  }, [activeIndex]);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const interval = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % WORDS.length);
    }, HOLD_MS + TRANSITION_MS);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <section
      id="intro"
      className="bg-surface-white pt-24 pb-20 lg:pt-40 lg:pb-32"
      aria-label="게임웍스 활동 소개"
    >
      <div className={sectionColumnClass}>
        <h2 className="flex flex-col items-start font-bold text-[clamp(1.75rem,8.4vw,3.75rem)] text-primary-950 leading-tight tracking-dense">
          {/* 하이라이트가 한 흐름처럼 단어 사이를 미끄러져 이동 */}
          <span className="home-intro-words gap-2 overflow-clip lg:gap-3">
            <span ref={wordsRef} className="inline-flex gap-2 lg:gap-3">
              {WORDS.map((word) => (
                <span key={word}>{word}</span>
              ))}
            </span>
            <span
              aria-hidden="true"
              className="home-intro-highlight"
              style={
                {
                  "--hx": `${highlight.x}px`,
                  "--hw": `${highlight.w}px`,
                } as React.CSSProperties
              }
            >
              <span className="inline-flex gap-2 lg:gap-3">
                {WORDS.map((word) => (
                  <span key={word} className="home-intro-word">
                    {word}
                  </span>
                ))}
              </span>
            </span>
          </span>
          <span>함께 배우고 직접 만들어요</span>
        </h2>

        <p className="mt-5 text-pretty break-keep text-body1 text-gray-700 leading-relaxed md:text-subheading lg:mt-7 lg:text-heading3 lg:leading-relaxed">
          스터디와 멘토링으로 배우고, 아이디어톤과 해커톤으로 실전 경험을 쌓아요
        </p>
      </div>
    </section>
  );
}
