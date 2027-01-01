import type { Plugin } from "vite";
import { SOCIAL_CHANNELS } from "../src/shared/config/contact.ts";
import {
  NOT_FOUND_META,
  PAGE_META,
  type PageMeta,
  SITE_NAME,
  SITE_URL,
} from "../src/shared/config/pageMeta.ts";

const PLACEHOLDER = "<!--page-meta-->";

/** 구글 서치 콘솔과 네이버 서치어드바이저의 소유 확인 값. 지우면 등록이 풀린다. */
const SITE_VERIFICATION = {
  "google-site-verification": "JQdAAkYbC5aBMOccQveY5xsgfQ6U2ObwNxab_tumgcA",
  "naver-site-verification": "1124dce99301b440eae36da9fccfbbc3b6e33d15",
};

function escapeHtml(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}

function headTags(path: string, meta: PageMeta) {
  const title = escapeHtml(meta.title);
  const description = escapeHtml(meta.description);
  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:locale" content="ko_KR" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${SITE_URL}/og.png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="GAMEWORKS 로고" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ];
  if (meta.noindex) {
    tags.push(`<meta name="robots" content="noindex" />`);
  } else {
    // 뒤에 붙은 값이나 다른 주소로 들어와도 검색에는 하나로 모이게 한다.
    tags.push(
      `<link rel="canonical" href="${SITE_URL}${path}" />`,
      `<meta property="og:url" content="${SITE_URL}${path}" />`
    );
  }
  if (path === "/") {
    const organization = {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE_NAME,
      alternateName: "GAMEWORKS",
      description: meta.description,
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/apple-touch-icon.png`,
      sameAs: Object.values(SOCIAL_CHANNELS).map(({ href }) => href),
    };
    tags.push(
      ...Object.entries(SITE_VERIFICATION).map(
        ([name, content]) => `<meta name="${name}" content="${content}" />`
      ),
      `<script type="application/ld+json">${JSON.stringify(organization)}</script>`
    );
  }
  return tags.join("\n    ");
}

/**
 * 주소마다 제목과 설명이 든 HTML을 만들고 사이트맵을 쓴다.
 * 404.html이 있으면 Cloudflare Pages가 없는 주소에 404로 응답한다.
 * 그래서 뒤가 바뀌는 주소는 public/_redirects에서 따로 연결한다.
 */
export function seoPlugin(): Plugin {
  const home = PAGE_META["/"] as PageMeta;
  return {
    name: "gameworks-seo",
    enforce: "post",
    // 미리 그릴 코드를 만드는 빌드에는 HTML이 없다.
    apply: (_config, { isSsrBuild }) => !isSsrBuild,
    transformIndexHtml: (html, { server }) =>
      server ? html.replace(PLACEHOLDER, headTags("/", home)) : html,
    generateBundle: {
      order: "post",
      handler(_options, bundle) {
        const index = bundle["index.html"];
        if (index?.type !== "asset") throw new Error("index.html을 찾지 못했어요");
        const template = String(index.source);
        if (!template.includes(PLACEHOLDER))
          throw new Error("index.html에 page-meta 자리가 없어요");

        const pages: [path: string, fileName: string, meta: PageMeta][] = Object.entries(
          PAGE_META
        ).map(([path, meta]) => [path, `${path.slice(1) || "index"}.html`, meta]);
        pages.push(["/404", "404.html", NOT_FOUND_META]);

        for (const [path, fileName, meta] of pages) {
          const source = template.replace(PLACEHOLDER, headTags(path, meta));
          if (fileName === "index.html") index.source = source;
          else this.emitFile({ type: "asset", fileName, source });
        }

        const urls = Object.entries(PAGE_META)
          .filter(([, meta]) => !meta.noindex)
          .map(([path]) => `  <url><loc>${SITE_URL}${path}</loc></url>`);
        this.emitFile({
          type: "asset",
          fileName: "sitemap.xml",
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
        });
        this.emitFile({
          type: "asset",
          fileName: "robots.txt",
          source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
        });
      },
    },
  };
}
