import { useRef, useState } from "react";
import { fieldError, fieldValidators, todayKstDateString } from "@/shared/lib";
import { Button, TextField } from "@/shared/ui";
import { StepHeading } from "@/shared/ui/form-wizard";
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
    <Button variant="outline" size="sm" onClick={handleCopy}>
      {copied ? "복사했어요" : "계좌 복사"}
    </Button>
  );
}

export function PaymentDateStep({ form }: { form: RegisterFormApi }) {
  const [copyFailed, setCopyFailed] = useState(false);

  return (
    <div className="flex flex-col gap-8">
      <StepHeading title="회비를 보내고 날짜를 알려 주세요" />

      <div className="rounded-2xl bg-gray-100 p-5">
        <div className="flex items-center justify-between gap-4">
          <p className="font-bold text-2xl text-primary-950 tracking-dense">
            {PAYMENT_AMOUNT_TEXT}
          </p>
          <CopyAccountButton onFail={setCopyFailed} />
        </div>
        <p className="mt-3 text-body1 text-primary-950">{PAYMENT_ACCOUNT_TEXT}</p>
        <p className="text-body2 text-gray-700">{PAYMENT_ACCOUNT_HOLDER_TEXT}</p>
        {copyFailed ? (
          <p role="alert" className="mt-3 text-accent-red text-body2">
            복사하지 못했어요. 계좌번호를 길게 눌러 복사해 주세요
          </p>
        ) : null}
      </div>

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
