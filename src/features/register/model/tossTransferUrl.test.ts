import { describe, expect, it } from "vitest";
import { tossTransferUrl } from "./tossTransferUrl";

const payment = {
  amount: 20000,
  bank: "신한은행",
  accountNumber: "000-000-000000",
  accountHolder: "김*임",
};

describe("tossTransferUrl", () => {
  it("은행 이름에서 '은행'을 빼고 계좌번호는 숫자만 넣는다", () => {
    expect(tossTransferUrl(payment)).toBe(
      "supertoss://send?amount=20000&bank=%EC%8B%A0%ED%95%9C&accountNo=000000000000&origin=qr"
    );
  });

  it("'은행'으로 끝나지 않는 이름은 그대로 넣는다", () => {
    expect(tossTransferUrl({ ...payment, bank: "카카오뱅크" })).toContain(
      `bank=${encodeURIComponent("카카오뱅크")}&`
    );
  });
});
