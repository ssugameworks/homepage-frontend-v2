import { type CSSProperties, Fragment } from "react";
import quoteBackground from "@/shared/assets/backgrounds/introduce-hero.webp";
import { GlassLayer, LIVE_BACKDROP_PROPS } from "@/shared/ui";

/** 원문 그대로 옮기고, 별표로 감싼 구절만 강조한다. */
const QUOTE = [
  "학부 선후배 그리고 동기들과 *함께하는 이 시간을 즐기시길* 바랍니다.",
  "순수한 목적으로 하루하루 진실되게 살아가신다면 보이지 않는 불확실한 *미래가 조금씩 보이기 시작할 것입니다*",
];

type QuotePart = { text: string; emphasized: boolean; words: { word: string; order: number }[] };

/** 문장을 강조 구절과 나머지로 나누고, 스크롤하면 밝아질 단어 순서를 처음부터 이어 매긴다. */
function parseQuote(sentences: string[]): QuotePart[][] {
  let order = 0;
  return sentences.map((sentence) =>
    sentence
      .split("*")
      .map((text, index) => ({
        text: text.trim(),
        emphasized: index % 2 === 1,
      }))
      .filter(({ text }) => text !== "")
      .map((part) => ({
        ...part,
        words: part.text.split(" ").map((word) => ({ word, order: order++ })),
      }))
  );
}

const QUOTE_PARTS = parseQuote(QUOTE);

/** 창립자의 말. 누가 한 말인지는 작게, 말 자체를 크게 보여 준다. */
export function FounderQuoteSection() {
  return (
    <section
      className="relative isolate overflow-clip bg-[#01040f] px-6 py-20 lg:py-32"
      aria-label="창립자의 말"
      data-header-tone="dark"
    >
      {/* 유리가 굴절시킬 무늬. 아래쪽 워터마크가 잘려 나가도록 구간보다 길게 깐다. */}
      <img
        src={quoteBackground}
        alt=""
        loading="lazy"
        aria-hidden="true"
        {...LIVE_BACKDROP_PROPS}
        className="-z-20 absolute inset-x-0 top-0 h-[118%] w-full max-w-none object-cover object-top opacity-65"
      />

      <figure className="relative isolate mx-auto flex w-full max-w-256 flex-col gap-6 rounded-3xl px-6 py-9 shadow-[0_12px_40px_rgba(0,0,0,0.28)] lg:gap-9 lg:px-16 lg:py-16">
        <GlassLayer tone="dark" />
        <figcaption>
          <h2 className="text-balance font-medium text-body1 text-gray-200 leading-relaxed lg:text-subheading">
            창립자 윤정하님께서 게임웍스에게 해주고 싶은 말
          </h2>
        </figcaption>
        <blockquote className="quote flex flex-col gap-4 font-medium text-white/60 text-xl leading-normal md:text-2xl md:leading-normal lg:gap-5 lg:text-3xl lg:leading-normal">
          {QUOTE_PARTS.map((parts) => (
            <p key={parts[0]?.text} className="text-pretty">
              {parts.map(({ text, emphasized, words }) => {
                const Tag = emphasized ? "strong" : "span";
                return (
                  <Tag key={text} className={emphasized ? "font-bold text-white" : undefined}>
                    {words.map(({ word, order }) => (
                      <Fragment key={order}>
                        <span className="quote-word" style={{ "--word": order } as CSSProperties}>
                          {word}
                        </span>{" "}
                      </Fragment>
                    ))}
                  </Tag>
                );
              })}
            </p>
          ))}
        </blockquote>
      </figure>
    </section>
  );
}
