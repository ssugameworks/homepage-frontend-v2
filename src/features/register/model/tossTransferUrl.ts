import type { SiteSettings } from "@/entities/site-setting";

type Payment = NonNullable<SiteSettings["payment"]>;

/**
 * 받는 계좌와 금액이 채워진 토스 송금 화면을 여는 주소.
 * 토스가 공식으로 안내하는 주소가 아니라 예고 없이 바뀔 수 있으니, 계좌 복사를 늘 함께 둔다.
 */
export function tossTransferUrl({ amount, bank, accountNumber }: Payment) {
  // URLSearchParams는 공백을 +로 바꿔 은행 이름이 달라질 수 있어 직접 인코딩한다.
  const bankName = encodeURIComponent(bank.trim().replace(/은행$/, ""));
  const account = accountNumber.replace(/\D/g, "");
  return `supertoss://send?amount=${amount}&bank=${bankName}&accountNo=${account}&origin=qr`;
}
