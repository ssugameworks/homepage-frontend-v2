import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import svgr from "vite-plugin-svgr";

export default defineConfig({
  plugins: [react(), svgr(), tailwindcss()],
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
      "^/api/(activities|forms/[^/]+)$": {
        target: "https://gameworks-v2.pages.dev",
        changeOrigin: true,
        bypass: (req) => (req.method === "GET" ? undefined : false),
      },
    },
  },
});
