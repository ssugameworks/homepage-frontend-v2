import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import svgr from "vite-plugin-svgr";
import { seoPlugin } from "./scripts/seoPlugin.ts";

export default defineConfig({
  plugins: [react(), svgr(), tailwindcss(), seoPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  server: {
    port: 3000,
    open: true,
    /**
     * vite만 켜면 Cloudflare Functions가 돌지 않아서, 읽기 요청만 배포된 사이트에서 받아 온다.
     * 신청과 가입 제출은 실제 노션에 저장되므로 연결하지 않는다. 제출까지 보려면 `bun run pages:dev`를 쓴다.
     */
    proxy: {
      "^/api/(activities|settings|executives|forms/[^/]+|preview/[^/]+|posters/[^/]+|register/check)(\\?.*)?$":
        {
          target: "https://gameworks.pages.dev",
          changeOrigin: true,
          bypass: (req) => (req.method === "GET" ? undefined : false),
          // 배포된 사이트가 준 저장 시간만큼 브라우저가 옛날 내용을 더 보여 주지 않게 한다.
          configure: (proxy) => {
            proxy.on("proxyRes", (res) => {
              res.headers["cache-control"] = "no-store";
            });
          },
        },
    },
  },
});
