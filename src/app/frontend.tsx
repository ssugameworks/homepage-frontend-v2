import { type DehydratedState, hydrate } from "@tanstack/react-query";
import { createRoot, hydrateRoot } from "react-dom/client";
import { createBrowserRouter, matchRoutes } from "react-router-dom";
import { markLiveBackdrops } from "@/shared/ui";
import App from "./App";
import { createQueryClient } from "./queryClient";
import { routes } from "./router/routes";

/** 미리 그린 화면을 첫 렌더링에서 그대로 이어받도록, 지금 주소의 페이지 코드를 먼저 받아 둔다. */
async function loadCurrentRoutes() {
  const matches = matchRoutes(routes, window.location) ?? [];
  await Promise.all(
    matches.map(async ({ route }) => {
      if (typeof route.lazy !== "function") return;
      Object.assign(route, await route.lazy(), { lazy: undefined });
    })
  );
}

async function start() {
  const root = document.getElementById("root");
  if (!root) return;
  const queryClient = createQueryClient();

  // 빌드할 때 그린 주소와 지금 주소가 같을 때만 이어받는다. 아니면 처음부터 그린다.
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  let canHydrate = root.dataset.prerendered === path;
  if (canHydrate) {
    try {
      await loadCurrentRoutes();
      const state = document.getElementById("prerendered-data")?.textContent;
      if (state) hydrate(queryClient, JSON.parse(state) as DehydratedState);
    } catch (error) {
      console.error("[Prerender] 미리 그린 화면을 이어받지 못했어요", error);
      canHydrate = false;
    }
  }

  const app = <App queryClient={queryClient} router={createBrowserRouter(routes)} />;
  if (canHydrate) {
    markLiveBackdrops(root);
    hydrateRoot(root, app);
  } else {
    createRoot(root).render(app);
  }
}

start();
