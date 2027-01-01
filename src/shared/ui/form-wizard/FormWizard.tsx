import { type AnyFormApi, useStore } from "@tanstack/react-form";
import { debounce } from "es-toolkit";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, describeError } from "@/shared/api";
import { Button, DmLink } from "@/shared/ui";
import { hideToast, showToast } from "@/shared/ui/Toast";
import { formColumnClass } from "./formColumn";
import {
  getAskedSteps,
  mergeSavedValues,
  type PersistedProgress,
  readProgress,
  resolveRestoredStep,
  restoreValues,
} from "./progress";
import { StepIndicator } from "./StepIndicator";
import { CaptchaError, Turnstile, type TurnstileHandle } from "./Turnstile";
import type { StepDefinition } from "./types";

/** 매 키 입력마다 sessionStorage에 쓰지 않도록, 입력이 잠깐 멈췄을 때만 저장한다. */
const PERSIST_DEBOUNCE_MS = 400;

const stepVariants = {
  enter: (direction: 1 | -1) => ({ opacity: 0, x: direction * 16 }),
  center: { opacity: 1, x: 0 },
  exit: (direction: 1 | -1) => ({ opacity: 0, x: direction * -16 }),
};

type FormWizardProps<TFormApi extends AnyFormApi> = {
  form: TFormApi;
  steps: StepDefinition<TFormApi>[];
  /** 무엇을 신청하는 폼인지. 질문이 주인공이므로 위에 작게 보여 준다. */
  title: string;
  submitLabel?: string;
  /** 제출에 실패했을 때 보여 줄 제목. 서버가 이유를 알려 주면 그 문구를 대신 쓴다. */
  submitErrorTitle: string;
  /** 적는 사이에 접수가 끝나(410) 다시 제출해도 소용없을 때, 제출 대신 할 일. */
  closedAction?: { label: string; onClick: () => void };
  /** sessionStorage에 진행 상황(스텝+입력값)을 저장할 때 쓰는 키. 폼마다 고유해야 함. */
  storageKey: string;
  /** 제출할 때 사람인지 확인하는 Cloudflare Turnstile 키. */
  captchaSiteKey: string;
  /** 답을 보낸다. 오류를 던지면 마지막 질문에 남아 이유를 보여 준다. */
  onSubmit: (captchaToken: string) => Promise<void>;
  /** 다 보낸 뒤 한 번 불린다. 폼을 떠나고 결과를 알리는 일을 맡는다. */
  onSubmitted: () => void;
  /** Called when "이전" is clicked on the first step. */
  onExit: () => void;
};

export function FormWizard<TFormApi extends AnyFormApi>({
  form,
  steps: allSteps,
  title,
  submitLabel = "제출하기",
  submitErrorTitle,
  closedAction,
  storageKey,
  captchaSiteKey,
  onSubmit,
  onSubmitted,
  onExit,
}: FormWizardProps<TFormApi>) {
  // 처음 읽은 값을 들고 있어야, 복원하기 전에 빈 폼이 저장돼도 잃지 않는다.
  const [saved] = useState(() => readProgress(storageKey));
  const [restored, setRestored] = useState(!saved);
  const values = useStore(form.store, (state) => state.values);
  // 답을 되살리기 전의 빈 폼으로 고르면, 조건에 맞는 스텝이 잠깐 빠져 엉뚱한 질문이 보인다.
  const steps = getAskedSteps(
    allSteps,
    saved && !restored ? mergeSavedValues(form, saved) : values
  );
  const [stepIndex, setStepIndex] = useState(() =>
    saved ? resolveRestoredStep(steps, saved.stepId, mergeSavedValues(form, saved)) : 0
  );
  const [direction, setDirection] = useState<1 | -1>(1);
  const [submitting, setSubmitting] = useState(false);
  /** 답을 확인하는 중에 다음을 눌러서, 확인이 끝나기를 기다리는지. */
  const [waiting, setWaiting] = useState(false);
  const captchaRef = useRef<TurnstileHandle>(null);
  const [submitFailure, setSubmitFailure] = useState<"retry" | "closed" | null>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  const [retryCount, setRetryCount] = useState(0);

  // 다음으로 넘어가지 못한 이유. 한 번에 하나만 띄운다.
  const noticeRef = useRef<{ id: string | number; incomplete?: string } | null>(null);
  const dismissNotice = useCallback(() => {
    if (noticeRef.current) hideToast(noticeRef.current.id);
    noticeRef.current = null;
  }, []);
  const notify = (...args: Parameters<typeof showToast>) => {
    dismissNotice();
    noticeRef.current = { id: showToast(...args) };
  };
  useEffect(() => dismissNotice, [dismissNotice]);

  // 보내는 동안 다른 페이지로 옮겼으면, 결과가 와도 그 페이지를 건드리지 않는다.
  const leftRef = useRef(false);
  useEffect(() => {
    leftRef.current = false;
    return () => {
      leftRef.current = true;
    };
  }, []);

  // 저장된 입력값 복원 — 마운트 시 한 번만.
  // biome-ignore lint/correctness/useExhaustiveDependencies: 마운트 시 1회만 실행되어야 함
  useEffect(() => {
    if (saved) restoreValues(form, saved);
    setRestored(true);
  }, []);

  const currentStep = steps[stepIndex];

  // 디바운서 자체는 리렌더와 무관하게 하나만 유지 — 매 렌더마다 새로 만들면 디바운스가 무의미해진다.
  const persistProgress = useRef(
    debounce((storageKey: string, progress: PersistedProgress) => {
      sessionStorage.setItem(storageKey, JSON.stringify(progress));
    }, PERSIST_DEBOUNCE_MS)
  ).current;
  // 폼을 떠나며 지운 내용이, 화면이 닫히기 전 리렌더에서 다시 저장되지 않게 한다.
  const discardedRef = useRef(false);
  const discardProgress = () => {
    discardedRef.current = true;
    persistProgress.cancel();
    sessionStorage.removeItem(storageKey);
  };
  // 입력하자마자 새로고침해도 마지막 글자까지 남도록, 기다리던 저장을 바로 끝낸다.
  useEffect(() => {
    const flush = () => persistProgress.flush();
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [persistProgress]);

  useEffect(() => {
    if (!currentStep || discardedRef.current) return;
    persistProgress(storageKey, { stepId: currentStep.id, values });
  }, [storageKey, currentStep, values, persistProgress]);

  // 답을 채우거나 바꾸면 "골라 주세요" 같은 안내를 거둔다. 제출 실패 안내는 답과 상관없이 남긴다.
  useEffect(() => {
    const shown = noticeRef.current?.incomplete;
    if (!shown || !currentStep) return;
    if (currentStep.canProceed(values) || currentStep.incompleteMessage !== shown) dismissNotice();
  }, [currentStep, values, dismissNotice]);

  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex === steps.length - 1;
  // 아직 답하지 않았는데 뒤에 조건부 질문이 있으면, 답에 따라 이어질 수 있어 제출이라고 하지 않는다.
  const mayContinue =
    currentStep !== undefined &&
    currentStep !== allSteps.at(-1) &&
    !currentStep.canProceed(values) &&
    !currentStep.isChecking?.(values);

  const goPrev = () => {
    setSubmitFailure(null);
    setWaiting(false);
    dismissNotice();
    if (isFirstStep) {
      discardProgress();
      onExit();
      return;
    }
    setDirection(-1);
    setStepIndex(stepIndex - 1);
  };

  /** 막힌 이유를 보여 주고, 고쳐야 할 첫 칸으로 옮겨 준다. */
  const showIncomplete = async (message?: string) => {
    dismissNotice();
    if (message) noticeRef.current = { id: showToast(message), incomplete: message };
    await form.validateAllFields("submit");
    requestAnimationFrame(() => {
      const invalid = columnRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      const target = invalid?.matches("input, textarea")
        ? invalid
        : invalid?.querySelector("input");
      target?.focus();
    });
  };

  const goNext = async () => {
    if (submitting || !currentStep) return;
    if (!currentStep.canProceed(values)) {
      if (currentStep.isChecking?.(values)) {
        setWaiting(true);
        return;
      }
      await showIncomplete(currentStep.incompleteMessage);
      return;
    }

    dismissNotice();
    setDirection(1);

    if (isLastStep) {
      setSubmitFailure(null);
      setSubmitting(true);
      try {
        const token = await captchaRef.current?.getToken();
        if (!token) throw new CaptchaError("사람인지 확인하지 못했어요");
        await onSubmit(token);
      } catch (err) {
        if (leftRef.current) return;
        setSubmitting(false);
        if (closedAction && err instanceof ApiError && err.status === 410) {
          setSubmitFailure("closed");
          notify("작성하는 동안 신청이 마감됐어요");
          return;
        }
        if (err instanceof ApiError && err.reason === "network") {
          notify("인터넷 연결을 확인해 주세요");
        } else {
          // 한 번 더 해도 안 되면 혼자 풀 수 없는 문제이므로 물어볼 곳을 알려 준다.
          const reason =
            err instanceof CaptchaError ? err.message : describeError(err, submitErrorTitle).title;
          notify(reason, {
            action: retryCount > 0 ? <DmLink place="toast" /> : undefined,
          });
        }
        setSubmitFailure("retry");
        setRetryCount((n) => n + 1);
        return;
      }
      // 떠날 때까지 버튼을 로딩 상태로 둔다.
      discardProgress();
      if (!leftRef.current) onSubmitted();
      return;
    }

    setStepIndex(stepIndex + 1);
  };

  // 기다리던 확인이 끝나면 이어서 넘어간다. 통과하지 못했으면 입력칸이 이유를 보여 준다.
  // biome-ignore lint/correctness/useExhaustiveDependencies: 답이 바뀔 때만 다시 살핀다
  useEffect(() => {
    if (!waiting || !currentStep || currentStep.isChecking?.(values)) return;
    setWaiting(false);
    if (currentStep.canProceed(values)) void goNext();
  }, [waiting, values]);

  const busy = submitting || waiting;
  const closed = submitFailure === "closed" ? closedAction : undefined;
  const leaveClosed = () => {
    discardProgress();
    closed?.onClick();
  };
  const nextLabel =
    isLastStep && !mayContinue ? (submitFailure ? "다시 제출하기" : submitLabel) : "다음";

  return (
    <div className={formColumnClass} ref={columnRef}>
      <div className="flex items-baseline justify-between gap-4 text-body2 text-gray-700">
        <h1 className="min-w-0 truncate font-medium">{title}</h1>
        <p aria-hidden className="shrink-0 tabular-nums">
          {stepIndex + 1}/{steps.length}
        </p>
      </div>
      <StepIndicator step={stepIndex + 1} total={steps.length} className="mt-3" />

      {/* 스텝마다 내용 길이가 달라도 버튼이 크게 움직이지 않도록 높이를 확보해 둔다. */}
      <div className="pt-10 lg:min-h-72 lg:pt-14" inert={submitting}>
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={stepIndex}
            custom={direction}
            variants={stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {currentStep?.render(form)}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-auto pt-10 lg:mt-0">
        <Turnstile siteKey={captchaSiteKey} ref={captchaRef} />
        <div className="flex items-center">
          <Button
            size="lg"
            variant="ghost"
            className="-mr-2 -ml-8"
            disabled={submitting}
            onClick={goPrev}
          >
            이전
          </Button>
          <Button
            size="lg"
            className="flex-1"
            loading={busy}
            onClick={closed ? leaveClosed : goNext}
          >
            {closed?.label ?? nextLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
