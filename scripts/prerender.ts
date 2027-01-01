import { readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { SITE_URL } from "../src/shared/config/pageMeta.ts";

/**
 * `vite build`가 만든 HTML의 빈 자리에 페이지 내용을 그려 넣는다.
 * 스크립트를 다 받기 전에도 내용이 보이고, 브라우저는 이 화면을 이어받는다.
 */

type ManifestChunk = { file: string; css?: string[]; imports?: string[] };
type Manifest = Record<string, ManifestChunk>;
type PrerenderModule = typeof import("../src/app/prerender.tsx");

const ROOT = path.resolve(import.meta.dirname, "..");
const DIST = path.join(ROOT, "dist");
const SERVER = path.join(ROOT, ".prerender");
const EMPTY_ROOT = '<div id="root"></div>';

/** 이 주소에서 쓰는 페이지 코드. 내용이 그려진 채로 시작하므로 스타일도 처음부터 있어야 한다. */
const PAGE_ENTRY: Record<string, string> = {
  "/": "src/pages/home/index.ts",
  "/introduce": "src/pages/introduce/index.ts",
  "/activities": "src/pages/activities/index.ts",
  "/members": "src/pages/members/index.ts",
  "/contact": "src/pages/contact/index.ts",
  "/privacy": "src/pages/privacy/index.ts",
};
const LAYOUT_ENTRY = "src/app/layouts/RootLayout.tsx";

/** 임원진은 노션에서 고치므로 배포된 사이트에서 받아 온다. 못 받아도 배포는 되고, 그 페이지만 열 때 불러온다. */
async function fetchRosters(): Promise<unknown> {
  try {
    const response = await fetch(`${SITE_URL}/api/executives`, {
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    console.warn("[prerender] 임원진을 받지 못해 비워 둬요:", error);
    return undefined;
  }
}

function headLinks(manifest: Manifest, entries: string[], html: string) {
  const files = new Set<string>();
  const styles = new Set<string>();
  const visited = new Set<string>();
  const visit = (key: string) => {
    if (visited.has(key)) return;
    visited.add(key);
    const chunk = manifest[key];
    if (!chunk) throw new Error(`manifest에 ${key}가 없어요`);
    files.add(chunk.file);
    for (const css of chunk.css ?? []) styles.add(css);
    for (const imported of chunk.imports ?? []) visit(imported);
  };
  for (const entry of entries) visit(entry);

  return [
    ...[...styles].map((file) => [file, `<link rel="stylesheet" crossorigin href="/${file}">`]),
    ...[...files].map((file) => [file, `<link rel="modulepreload" crossorigin href="/${file}">`]),
  ]
    .filter(([file]) => !html.includes(`/${file}`))
    .map(([, tag]) => tag)
    .join("\n    ");
}

const entry = (await readdir(SERVER)).find((file) => /^prerender\.m?js$/.test(file));
if (!entry) throw new Error("미리 그릴 코드가 없어요. bun run build로 실행해 주세요");
const { PRERENDER_PATHS, renderPage } = (await import(path.join(SERVER, entry))) as PrerenderModule;

const manifestDir = path.join(DIST, ".vite");
const manifest = JSON.parse(
  await readFile(path.join(manifestDir, "manifest.json"), "utf8")
) as Manifest;
const rosters = await fetchRosters();

for (const page of PRERENDER_PATHS) {
  const pageEntry = PAGE_ENTRY[page];
  if (!pageEntry) throw new Error(`${page}의 페이지 코드를 PAGE_ENTRY에 적어 주세요`);

  const file = path.join(DIST, `${page.slice(1) || "index"}.html`);
  const source = await readFile(file, "utf8");
  if (!source.includes(EMPTY_ROOT)) throw new Error(`${file}에 내용을 넣을 자리가 없어요`);

  const { html, state } = await renderPage(page, rosters);
  // 데이터에 </script>가 들어 있어도 여기서 끝나지 않게 한다.
  const data = state.queries.length
    ? `<script type="application/json" id="prerendered-data">${JSON.stringify(state).replaceAll("<", "\\u003c")}</script>`
    : "";
  const links = headLinks(manifest, [LAYOUT_ENTRY, pageEntry], source);
  const output = source
    .replace("</head>", () => `  ${links}\n  </head>`)
    .replace(EMPTY_ROOT, () => `<div id="root" data-prerendered="${page}">${html}</div>${data}`);
  await writeFile(file, output);
  console.log(`[prerender] ${page} ${(output.length / 1024).toFixed(1)}kB`);
}

await rm(manifestDir, { recursive: true });
await rm(SERVER, { recursive: true });
