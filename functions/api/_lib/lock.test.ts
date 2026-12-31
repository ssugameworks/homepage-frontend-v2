import { describe, expect, it } from "vitest";
import { type KVNamespace, SubmitLockedError, withSubmitLock } from "./lock";

/** 실제 Cloudflare KV처럼 60초 미만의 TTL을 거부한다. */
function createKv(overrides: Partial<KVNamespace> = {}): KVNamespace {
  const store = new Map<string, string>();
  return {
    get: async (key) => store.get(key) ?? null,
    put: async (key, value, options) => {
      if (options?.expirationTtl !== undefined && options.expirationTtl < 60) {
        throw new Error(`KV PUT failed: 400 Invalid expiration_ttl of ${options.expirationTtl}`);
      }
      store.set(key, value);
    },
    delete: async (key) => {
      store.delete(key);
    },
    ...overrides,
  };
}

describe("withSubmitLock", () => {
  it("KV가 허용하는 TTL로 락을 잡고 작업 후 해제한다", async () => {
    const kv = createKv();
    await expect(withSubmitLock(kv, "a", async () => "ok")).resolves.toBe("ok");
    await expect(withSubmitLock(kv, "a", async () => "again")).resolves.toBe("again");
  });

  it("같은 키의 제출이 진행 중이면 거부한다", async () => {
    const kv = createKv();
    await withSubmitLock(kv, "a", async () => {
      await expect(withSubmitLock(kv, "a", async () => "dup")).rejects.toThrow(SubmitLockedError);
    });
  });

  it("KV 한도를 넘겨 락을 잡지 못해도 제출은 한 번 받는다", async () => {
    const fail = () => Promise.reject(new Error("KV limit exceeded"));
    for (const kv of [createKv({ put: fail }), createKv({ get: fail })]) {
      let calls = 0;
      await expect(withSubmitLock(kv, "a", async () => ++calls)).resolves.toBe(1);
      expect(calls).toBe(1);
    }
  });

  it("해제에 실패해도 제출 결과를 돌려준다", async () => {
    const kv = createKv({ delete: () => Promise.reject(new Error("KV down")) });
    await expect(withSubmitLock(kv, "a", async () => "ok")).resolves.toBe("ok");
  });
});
