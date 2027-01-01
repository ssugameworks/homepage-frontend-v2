import { type Ref, useEffect, useImperativeHandle, useRef, useState } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: "light" | "dark" | "auto";
          size?: "normal" | "flexible" | "compact";
          execution?: "render" | "execute";
          appearance?: "always" | "execute" | "interaction-only";
          retry?: "auto" | "never";
          "refresh-expired"?: "auto" | "manual" | "never";
          callback: (token: string) => void;
          "error-callback"?: (error?: unknown) => boolean;
          "unsupported-callback"?: () => void;
          "before-interactive-callback"?: () => void;
          "after-interactive-callback"?: () => void;
        }
      ) => string;
      execute: (widgetId: string) => void;
      remove: (widgetId: string) => void;
      reset: (widgetId: string) => void;
    };
  }
}

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js";

/** 사용자가 직접 확인하는 중이 아닌데도 답이 없으면 포기하는 시간. */
const SILENT_TIMEOUT_MS = 20_000;

/** 제출 전 확인을 마치지 못했다. message를 사용자에게 그대로 보여 준다. */
export class CaptchaError extends Error {}

const blockedError = () => new CaptchaError("확인 창이 막혔어요. 광고 차단을 꺼 주세요");
const failedError = () => new CaptchaError("사람인지 확인하지 못했어요");

function loadTurnstileScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();

  const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(blockedError()));
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(blockedError());
    };
    document.head.appendChild(script);
  });
}

export type TurnstileHandle = {
  /** 사람인지 확인하고 한 번만 쓸 수 있는 토큰을 받는다. 실패하면 CaptchaError를 던진다. */
  getToken: () => Promise<string>;
};

type TurnstileProps = {
  siteKey: string;
  ref: Ref<TurnstileHandle>;
};

/**
 * 봇 신청 방지용 Cloudflare Turnstile. 폼을 여는 동안 미리 준비만 해 두고, 제출할 때 확인한다.
 * 대부분은 아무것도 보지 못하고, 직접 눌러야 하는 사람에게만 확인 창이 나타난다.
 */
export function Turnstile({ siteKey, ref }: TurnstileProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [interactive, setInteractive] = useState(false);
  const runRef = useRef<(() => Promise<string>) | null>(null);

  useImperativeHandle(
    ref,
    () => ({ getToken: () => runRef.current?.() ?? Promise.reject(failedError()) }),
    []
  );

  useEffect(() => {
    let disposed = false;
    let widgetId: string | undefined;
    let used = false;
    let preparing: Promise<string> | null = null;
    let pending: { resolve: (token: string) => void; reject: (error: Error) => void } | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const settle = (finish: (waiting: NonNullable<typeof pending>) => void) => {
      clearTimeout(timer);
      if (disposed) return;
      setInteractive(false);
      if (pending) finish(pending);
      pending = null;
    };
    const fail = () => settle(({ reject }) => reject(failedError()));
    const startTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(fail, SILENT_TIMEOUT_MS);
    };

    const prepare = async () => {
      if (!siteKey) {
        console.error("[Turnstile] VITE_TURNSTILE_SITE_KEY is empty or not configured!");
        throw failedError();
      }
      await loadTurnstileScript();
      if (disposed || !containerRef.current || !window.turnstile) throw failedError();
      widgetId = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        // 사이트에 어두운 테마가 없으므로 기기 설정을 따르지 않게 한다.
        theme: "light",
        size: "flexible",
        execution: "execute",
        appearance: "interaction-only",
        // 실패하면 바로 알리고, 다시 제출할 때 새로 확인한다.
        retry: "never",
        "refresh-expired": "never",
        callback: (token) => settle(({ resolve }) => resolve(token)),
        "error-callback": (error) => {
          console.error("[Turnstile] Widget error code:", error);
          fail();
          return true;
        },
        "unsupported-callback": fail,
        "before-interactive-callback": () => {
          clearTimeout(timer);
          setInteractive(true);
          requestAnimationFrame(() =>
            rootRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })
          );
        },
        "after-interactive-callback": () => {
          setInteractive(false);
          if (pending) startTimer();
        },
      });
      return widgetId;
    };
    const ready = () => {
      preparing ??= prepare().catch((error: unknown) => {
        // 다시 제출하면 처음부터 새로 불러온다.
        preparing = null;
        throw error;
      });
      return preparing;
    };

    runRef.current = async () => {
      const id = await ready();
      return new Promise<string>((resolve, reject) => {
        pending = { resolve, reject };
        startTimer();
        if (used) window.turnstile?.reset(id);
        used = true;
        window.turnstile?.execute(id);
      });
    };
    // 미리 불러오다 실패한 것은 제출할 때 알린다.
    ready().catch(() => {});

    return () => {
      disposed = true;
      clearTimeout(timer);
      runRef.current = null;
      if (widgetId) window.turnstile?.remove(widgetId);
    };
  }, [siteKey]);

  return (
    <div ref={rootRef} className={interactive ? "mb-6 scroll-mb-28" : undefined}>
      {interactive ? (
        <p role="status" className="mb-3 font-medium text-body1 text-primary-950">
          아래를 눌러 사람인지 확인해 주세요
        </p>
      ) : null}
      <div ref={containerRef} />
    </div>
  );
}
