import { describe, expect, it } from "vitest";
import { ApiError, describeError } from "./error";

describe("describeError", () => {
  it("서버가 알려 준 거절 이유는 그대로 보여 준다", () => {
    const error = new ApiError("신청 기간이 아니에요", "rejected", { status: 400 });
    expect(describeError(error, "신청하지 못했어요")).toEqual({ title: "신청 기간이 아니에요" });
  });

  it("내부 오류 문구는 내보내지 않는다", () => {
    const { title } = describeError(new TypeError("x is undefined"), "신청하지 못했어요");
    expect(title).toBe("신청하지 못했어요");
  });

  it("연결이 끊겼으면 연결을 확인하라고 안내한다", () => {
    const error = new ApiError("실패", "network");
    expect(describeError(error, "신청하지 못했어요").description).toContain("인터넷 연결");
  });
});
