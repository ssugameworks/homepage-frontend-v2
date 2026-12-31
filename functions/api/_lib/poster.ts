import { filesUrl, type NotionPage, select } from "./notion";

/** 브라우저가 이미지로만 다루는 형식. SVG처럼 스크립트를 담을 수 있는 파일은 우리 주소로 내보내지 않는다. */
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);

/** 노션에 올린 파일마다 다른 값. 서명이 바뀌어도 그대로이고, 파일을 갈아 끼우면 바뀐다. */
export function posterVersion(page: NotionPage): string | null {
  const url = filesUrl("포스터", page);
  if (!url) return null;
  const { hostname, pathname } = new URL(url);
  if (!hostname.endsWith(".amazonaws.com")) return null;
  return pathname.split("/").at(-2) || null;
}

/**
 * 화면에 줄 포스터 주소. 노션 파일 주소는 계속 바뀌어 브라우저에 저장되지 않고 미국 서버에서 오느라 느려서,
 * 가까운 Cloudflare 서버에 저장해 두는 우리 주소로 바꾼다. 초안과 외부 링크는 원래 주소를 그대로 준다.
 */
export function posterUrl(page: NotionPage): string {
  const version = posterVersion(page);
  if (!version || select("상태", page) === "초안") return filesUrl("포스터", page);
  return `/api/posters/${page.id}?v=${encodeURIComponent(version)}`;
}

export function posterCacheKey(pageId: string, version: string): Request {
  return new Request(
    `https://cache.local/posters/${pageId.replaceAll("-", "")}/${encodeURIComponent(version)}`
  );
}

/** 노션에서 포스터를 받아 오래 저장해도 되는 응답으로 만든다. 받지 못했거나 이미지가 아니면 null. */
export async function fetchPoster(page: NotionPage): Promise<Response | null> {
  const res = await fetch(filesUrl("포스터", page));
  const type = res.headers.get("Content-Type")?.split(";")[0]?.trim().toLowerCase() ?? "";
  if (!res.ok || !IMAGE_TYPES.has(type)) {
    await res.body?.cancel();
    return null;
  }
  const headers = new Headers({
    "Content-Type": type,
    // 파일이 바뀌면 주소도 바뀌므로 다시 확인하지 않아도 된다.
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  });
  const length = res.headers.get("Content-Length");
  if (length) headers.set("Content-Length", length);
  return new Response(res.body, { headers });
}

/** 목록을 보낼 때 앞쪽 포스터를 미리 저장해 두어, 처음 온 사람도 덜 기다리게 한다. */
export async function warmPosters(cache: Cache, pages: NotionPage[]): Promise<void> {
  await Promise.allSettled(
    pages.map(async (page) => {
      const version = posterVersion(page);
      if (!version) return;
      const key = posterCacheKey(page.id, version);
      if (await cache.match(key)) return;
      const poster = await fetchPoster(page);
      if (poster) await cache.put(key, poster);
    })
  );
}
