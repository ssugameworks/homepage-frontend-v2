import type { z } from "zod";
import { ApiError } from "./error";

const API_BASE = "/api";

async function request<T>(
  path: string,
  init: RequestInit | undefined,
  fallbackErrorMessage: string
): Promise<T> {
  // 네트워크 단절이나 JSON이 아닌 응답은 브라우저의 영문 에러 대신 화면용 문구로 바꾼다.
  const res = await fetch(`${API_BASE}${path}`, init).catch((cause: unknown) => {
    throw new ApiError(fallbackErrorMessage, "network", { cause });
  });
  if (!res.ok) {
    const { status } = res;
    // 5xx에는 설정 오류처럼 운영자만 알면 되는 문구가 담길 수 있어 화면에 내보내지 않는다.
    if (status >= 500) throw new ApiError(fallbackErrorMessage, "server", { status });
    const body = await res.json().catch(() => null);
    if (typeof body?.error !== "string") {
      throw new ApiError(fallbackErrorMessage, "server", { status });
    }
    throw new ApiError(body.error, "rejected", { status });
  }
  return res.json().catch((cause: unknown) => {
    throw new ApiError(fallbackErrorMessage, "server", { cause });
  });
}

export function apiGet<T>(path: string, fallbackErrorMessage: string): Promise<T> {
  return request<T>(path, undefined, fallbackErrorMessage);
}

/**
 * apiGet + 응답 형태를 zod 스키마로 검증. 백엔드 응답이 기대한 형태와 어긋나면
 * 화면 렌더링 중 알 수 없는 곳에서 죽는 대신 여기서 바로 (사용자에게 친숙한 메시지로) 실패한다.
 */
export async function apiGetValidated<T>(
  path: string,
  schema: z.ZodType<T>,
  fallbackErrorMessage: string
): Promise<T> {
  const raw = await apiGet<unknown>(path, fallbackErrorMessage);
  const result = schema.safeParse(raw);
  if (!result.success) throw new ApiError(fallbackErrorMessage, "server");
  return result.data;
}

export function apiPost<T = unknown>(
  path: string,
  body: unknown,
  fallbackErrorMessage: string
): Promise<T> {
  return request<T>(
    path,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
    fallbackErrorMessage
  );
}
