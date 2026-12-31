/**
 * - network: 서버에 닿지 못했다
 * - server: 서버가 처리하지 못했거나 알 수 없는 응답을 줬다
 * - rejected: 서버가 이유를 알려 주며 거절했다
 */
export type ApiErrorReason = "network" | "server" | "rejected";

export class ApiError extends Error {
  readonly reason: ApiErrorReason;
  readonly status?: number;

  constructor(
    message: string,
    reason: ApiErrorReason,
    options: ErrorOptions & { status?: number } = {}
  ) {
    super(message, options);
    this.name = "ApiError";
    this.reason = reason;
    this.status = options.status;
  }
}

/** 오류 화면에 쓸 제목과, 사용자가 다음에 할 일. 내부 오류 문구는 내보내지 않는다. */
export function describeError(
  error: unknown,
  fallbackTitle: string
): { title: string; description?: string } {
  if (!(error instanceof ApiError) || error.reason === "server") {
    return { title: fallbackTitle, description: "잠시 후 다시 시도해 주세요." };
  }
  if (error.reason === "network") {
    return { title: fallbackTitle, description: "인터넷 연결을 확인하고 다시 시도해 주세요." };
  }
  return { title: error.message };
}
