import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { enforceRateLimit, RateLimitedError } from "./rateLimit";

const RATE_LIMIT = { limit: 2, windowSeconds: 60 };
const NOW = Date.parse("2027-01-01T00:00:00Z");
const originalCaches = globalThis.caches;

function stubCache(cache: Pick<Cache, "match" | "put">) {
  Object.defineProperty(globalThis, "caches", { value: { default: cache }, configurable: true });
}

beforeEach(() => {
  const store = new Map<string, Response>();
  stubCache({
    match: async (key) => store.get((key as Request).url)?.clone(),
    put: async (key, response) => void store.set((key as Request).url, response),
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  Object.defineProperty(globalThis, "caches", { value: originalCaches, configurable: true });
});

describe("enforceRateLimit", () => {
  it("정한 횟수를 넘으면 거부하고, 시간이 지나면 다시 받는다", async () => {
    await enforceRateLimit("a", RATE_LIMIT, NOW);
    await enforceRateLimit("a", RATE_LIMIT, NOW);
    await expect(enforceRateLimit("a", RATE_LIMIT, NOW)).rejects.toThrow(RateLimitedError);
    await expect(enforceRateLimit("a", RATE_LIMIT, NOW + 60_000)).resolves.toBeUndefined();
  });

  it("사람마다 따로 센다", async () => {
    await enforceRateLimit("a", RATE_LIMIT, NOW);
    await enforceRateLimit("a", RATE_LIMIT, NOW);
    await expect(enforceRateLimit("2001:db8::1", RATE_LIMIT, NOW)).resolves.toBeUndefined();
  });

  it("캐시를 쓰지 못하면 요청을 막지 않는다", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fail = () => Promise.reject(new Error("cache down"));
    stubCache({ match: fail, put: fail });
    await expect(enforceRateLimit("a", RATE_LIMIT, NOW)).resolves.toBeUndefined();
  });
});
