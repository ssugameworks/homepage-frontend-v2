import { dehydrate } from "@tanstack/react-query";
import { renderToString } from "react-dom/server";
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from "react-router-dom";
import { rostersQuery, rostersResponseSchema } from "@/entities/executive";
import { ROUTES, SITE_URL } from "@/shared/config";
import { AppProviders } from "./App";
import { createQueryClient } from "./queryClient";
import { routes } from "./router/routes";

/** 빌드할 때 HTML로 그려 두는 주소. 가입과 신청은 입력하던 내용을 되살려야 해서 브라우저에서만 그린다. */
export const PRERENDER_PATHS = [
  ROUTES.HOME,
  ROUTES.INTRODUCE,
  ROUTES.ACTIVITIES,
  ROUTES.MEMBERS,
  ROUTES.CONTACT,
  ROUTES.PRIVACY,
];

/** 페이지의 HTML과, 그 HTML을 그릴 때 쓴 데이터. rosters는 `/api/executives`의 응답이다. */
export async function renderPage(path: string, rosters?: unknown) {
  const handler = createStaticHandler(routes);
  const context = await handler.query(new Request(new URL(path, SITE_URL)));
  if (context instanceof Response) throw new Error(`${path}가 다른 주소로 넘어가요`);

  const queryClient = createQueryClient();
  // 못 받았거나 형식이 다르면 비워 두고, 페이지를 열 때 불러온다.
  const parsed = rostersResponseSchema.safeParse(rosters);
  if (path === ROUTES.MEMBERS && parsed.success) {
    queryClient.setQueryData(rostersQuery.queryKey, parsed.data.rosters);
  }
  const html = renderToString(
    <AppProviders queryClient={queryClient}>
      <StaticRouterProvider
        router={createStaticRouter(handler.dataRoutes, context)}
        context={context}
        hydrate={false}
      />
    </AppProviders>
  );
  return { html, state: dehydrate(queryClient) };
}
