import { Check, Copy } from "lucide-react";
import { useRef, useState } from "react";
import { fieldError, fieldValidators, todayKstDateString } from "@/shared/lib";
import { Button, TextField } from "@/shared/ui";
import {
  PAYMENT_ACCOUNT_COPY_TEXT,
  PAYMENT_ACCOUNT_HOLDER_TEXT,
  PAYMENT_ACCOUNT_TEXT,
  PAYMENT_AMOUNT_TEXT,
} from "../../model/constants";
import type { RegisterForm } from "../../model/types";
import type { RegisterFormApi } from "../../model/useRegisterForm";
import { formatPaymentDate, isValidPaymentDate, paymentDateSchema } from "../../model/validation";

function CopyAccountButton({ onFail }: { onFail: (failed: boolean) => void }) {
  const [copied, setCopied] = useState(false);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PAYMENT_ACCOUNT_COPY_TEXT);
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
    <Button
      type="button"
      variant="outline"
      size="xs"
      aria-label={copied ? "계좌 복사됨" : "계좌 복사"}
      className="h-auto w-auto min-w-0 shrink-0 self-center rounded-lg border-gray-300 bg-transparent p-2 text-text-tertiary hover:enabled:border-transparent hover:enabled:bg-gray-600 hover:enabled:text-white hover:enabled:after:opacity-0"
      onClick={handleCopy}
    >
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
    </Button>
  );
}

export function PaymentDateStep({ form }: { form: RegisterFormApi }) {
  const [copyFailed, setCopyFailed] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="typo-heading3 typo-bold text-primary-950">회비를 납부해주세요</p>
        <p className="typo-body2 text-text-tertiary">
          아래 계좌로 입금 후, 납부한 날짜를 입력해주세요
        </p>
      </div>

      <div className="flex flex-col gap-1.5 rounded-2xl border-2 border-solid border-gray-200 p-4.25">
        <p className="typo-body1 typo-bold text-primary-950">{PAYMENT_AMOUNT_TEXT}</p>
        <div className="flex items-center justify-between gap-2">
          <p className="typo-body2 text-gray-700">
            {PAYMENT_ACCOUNT_TEXT}
            <br />
            {PAYMENT_ACCOUNT_HOLDER_TEXT}
          </p>
          <CopyAccountButton onFail={setCopyFailed} />
        </div>
        {copyFailed ? (
          <p role="alert" className="typo-body2 text-accent-red">
            복사하지 못했어요. 계좌번호를 길게 눌러 복사해 주세요
          </p>
        ) : null}
      </div>

      <form.Field name="paymentDate" validators={fieldValidators(paymentDateSchema)}>
        {(field) => {
          const message = fieldError(field, paymentDateSchema);
          return (
            <TextField
              label="납부 날짜"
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
                  size="md"
                  className="h-12.75 w-auto min-w-0 shrink-0 rounded-2xl px-4"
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
