import { useRef, useState } from "react";
import { type SiteSettings, useSiteSettings } from "@/entities/site-setting";
import { fieldError, fieldValidators, todayKstDateString } from "@/shared/lib";
import { Button, TextField } from "@/shared/ui";
import { StepHeading } from "@/shared/ui/form-wizard";
import { tossTransferUrl } from "../../model/tossTransferUrl";
import type { RegisterForm } from "../../model/types";
import type { RegisterFormApi } from "../../model/useRegisterForm";
import { formatPaymentDate, isValidPaymentDate, paymentDateSchema } from "../../model/validation";

type Payment = NonNullable<SiteSettings["payment"]>;

function CopyAccountButton({
  payment,
  onFail,
}: {
  payment: Payment;
  onFail: (failed: boolean) => void;
}) {
  const [copied, setCopied] = useState(false);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `${payment.bank} ${payment.accountNumber} ${payment.accountHolder}`
      );
      setCopied(true);
      onFail(false);
      // 복사 상태 해제 전 다시 복사하면, 먼저 걸린 타이머가 이번 복사 상태를 조기에 꺼버리지 않도록 갱신한다.
      if (copiedTimerRef.current !== null) clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      // 인앱 브라우저처럼 클립보드가 막힌 환경에서는 직접 복사하도록 알린다.
      onFail(true);
    }
  };

  return (
    <Button variant="outline" size="sm" onClick={handleCopy}>
      {copied ? "복사했어요" : "계좌 복사"}
    </Button>
  );
}

/** 토스 앱이 있을 만한 휴대폰과 태블릿에서만 보인다. */
function TossTransferButton({ payment }: { payment: Payment }) {
  return (
    <div className="mt-5 hidden pointer-coarse:block">
      <Button
        variant="outline"
        fullWidth
        onClick={() => {
          window.location.href = tossTransferUrl(payment);
        }}
      >
        토스로 보내기
      </Button>
    </div>
  );
}

/** 보낼 금액과 계좌. 불러오지 못하면 옛 계좌 대신 다시 불러오게 한다. */
function PaymentAccount() {
  const { data: settings, isFetching, refetch } = useSiteSettings();
  const [copyFailed, setCopyFailed] = useState(false);
  const payment = settings?.payment;

  if (!payment && isFetching) {
    return (
      <div
        role="status"
        aria-label="계좌를 불러오고 있어요"
        className="h-34 animate-pulse rounded-2xl bg-gray-100 motion-reduce:animate-none"
      />
    );
  }
  if (!payment) {
    return (
      <div role="alert" className="flex flex-col items-start gap-4 rounded-2xl bg-gray-100 p-5">
        <div>
          <p className="font-bold text-primary-950 text-subheading">계좌를 불러오지 못했어요</p>
          <p className="mt-1 text-body1 text-gray-700">
            다시 불러와도 안 보이면 운영진에게 알려 주세요.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          다시 불러오기
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-gray-100 p-5">
      <div className="flex items-center justify-between gap-4">
        <p className="font-bold text-2xl text-primary-950 tracking-dense">
          {payment.amount.toLocaleString("ko-KR")}원
        </p>
        <CopyAccountButton payment={payment} onFail={setCopyFailed} />
      </div>
      <p className="mt-3 text-body1 text-primary-950">
        {payment.bank} {payment.accountNumber}
      </p>
      <p className="text-body2 text-gray-700">예금주: {payment.accountHolder}</p>
      {copyFailed ? (
        <p role="alert" className="mt-3 text-accent-red text-body2">
          복사하지 못했어요. 계좌번호를 길게 눌러 복사해 주세요
        </p>
      ) : null}
      <TossTransferButton payment={payment} />
    </div>
  );
}

export function PaymentDateStep({ form }: { form: RegisterFormApi }) {
  return (
    <div className="flex flex-col gap-8">
      <StepHeading title="회비를 보내고 날짜를 알려 주세요" />

      <PaymentAccount />

      <form.Field name="paymentDate" validators={fieldValidators(paymentDateSchema)}>
        {(field) => {
          const message = fieldError(field, paymentDateSchema);
          return (
            <TextField
              label="보낸 날짜"
              name="paymentDate"
              inputMode="numeric"
              maxLength={10}
              placeholder="YYYY/MM/DD"
              value={field.state.value}
              onChange={(e) => field.handleChange(formatPaymentDate(e.target.value))}
              onBlur={field.handleBlur}
              hint={message}
              state={message ? "error" : "default"}
              addon={
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => field.handleChange(todayKstDateString().replaceAll("-", "/"))}
                >
                  오늘
                </Button>
              }
            />
          );
        }}
      </form.Field>
    </div>
  );
}

export function canProceedPaymentDate(form: RegisterForm) {
  return isValidPaymentDate(form.paymentDate);
}
