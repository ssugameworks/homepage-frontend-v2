import type { Env } from "./notion";

/**
 * 요청한 사람의 IP. gameworks.pages.dev는 이 서버로 요청을 대신 전달해서
 * CF-Connecting-IP에 방문자가 아닌 전달 서버의 IP가 들어온다.
 * 비밀값이 맞는 요청만 전달받은 IP를 믿는다.
 */
export function getClientIp(request: Request, env: Pick<Env, "PROXY_SECRET">): string | null {
  const isTrustedProxy =
    Boolean(env.PROXY_SECRET) && request.headers.get("X-Proxy-Secret") === env.PROXY_SECRET;
  const forwardedIp = isTrustedProxy ? request.headers.get("X-Client-IP") : null;
  return forwardedIp ?? request.headers.get("CF-Connecting-IP");
}
