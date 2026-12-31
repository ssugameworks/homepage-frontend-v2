import { describe, expect, it } from "vitest";
import { getClientIp } from "./clientIp";

function request(headers: Record<string, string>) {
  return new Request("https://example.com/api", { headers });
}

const forwarded = { "CF-Connecting-IP": "10.0.0.1", "X-Client-IP": "203.0.113.7" };

describe("getClientIp", () => {
  it("비밀값이 맞으면 전달받은 IP를 쓴다", () => {
    const req = request({ ...forwarded, "X-Proxy-Secret": "secret" });
    expect(getClientIp(req, { PROXY_SECRET: "secret" })).toBe("203.0.113.7");
  });

  it("비밀값이 없거나 틀리면 전달받은 IP를 믿지 않는다", () => {
    expect(getClientIp(request(forwarded), { PROXY_SECRET: "secret" })).toBe("10.0.0.1");
    const wrong = request({ ...forwarded, "X-Proxy-Secret": "wrong" });
    expect(getClientIp(wrong, { PROXY_SECRET: "secret" })).toBe("10.0.0.1");
  });

  it("서버에 비밀값을 설정하지 않았으면 전달받은 IP를 믿지 않는다", () => {
    const req = request({ ...forwarded, "X-Proxy-Secret": "" });
    expect(getClientIp(req, {})).toBe("10.0.0.1");
    expect(getClientIp(req, { PROXY_SECRET: "" })).toBe("10.0.0.1");
  });
});
