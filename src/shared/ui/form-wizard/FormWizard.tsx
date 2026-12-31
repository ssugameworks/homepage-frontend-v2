import { type AnyFormApi, useStore } from "@tanstack/react-form";
import { debounce } from "es-toolkit";
import { AnimatePresence, motion } from "framer-motion";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { describeError } from "@/shared/api";
import { Button, FormNotice, type FormNoticeProps } from "@/shared/ui";
import { formColumnClass } from "./formColumn";
import {
  mergeSavedValues,
  type PersistedProgress,
  readProgress,
  resolveRestoredStep,
  restoreValues,
} from "./progress";
import { StepIndicator } from "./StepIndicator";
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
  completeSlot: ReactNode;
  submitLabel?: string;
  /** 완료 화면의 버튼. onFinish로 어디에 가는지 알 수 있게 쓴다. */
  completeLabel: string;
  /** 제출에 실패했을 때 보여 줄 제목. 서버가 이유를 알려 주면 그 문구를 대신 쓴다. */
  submitErrorTitle: string;
  /** sessionStorage에 진행 상황(스텝+입력값)을 저장할 때 쓰는 키. 폼마다 고유해야 함. */
  storageKey: string;
  /** Called once, right before moving into the complete step. Throw to stay on the last step and show the error. */
  onComplete: () => void | Promise<void>;
  /** Called when the primary button is clicked on the complete step. */
  onFinish: () => void;
  /** Called when "이전" is clicked on the first step. */
  onExit: () => void;
};

export function FormWizard<TFormApi extends AnyFormApi>({
  form,
  steps,
  title,
  completeSlot,
  submitLabel = "제출하기",
  completeLabel,
  submitErrorTitle,
  storageKey,
  onComplete,
  onFinish,
  onExit,
}: FormWizardProps<TFormApi>) {
  // 처음 읽은 값을 들고 있어야, 복원하기 전에 빈 폼이 저장돼도 잃지 않는다.
  const [saved] = useState(() => readProgress(storageKey));
  const [stepIndex, setStepIndex] = useState<number | "complete">(() =>
    saved ? resolveRestoredStep(steps, saved.stepId, mergeSavedValues(form, saved)) : 0
  );
  const [direction, setDirection] = useState<1 | -1>(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<FormNoticeProps | null>(null);
  // 답하지 않은 채 "다음"을 누른 스텝. 답을 채우거나 스텝을 옮기면 안내도 사라진다.
  const [attemptedStepId, setAttemptedStepId] = useState<string | null>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  const [retryCount, setRetryCount] = useState(0);
  const values = useStore(form.store, (state) => state.values);

  // 저장된 입력값 복원 — 마운트 시 한 번만.
  // biome-ignore lint/correctness/useExhaustiveDependencies: 마운트 시 1회만 실행되어야 함
  useEffect(() => {
    if (saved) restoreValues(form, saved);
  }, []);

  const currentStep = stepIndex === "complete" ? null : steps[stepIndex];

  // 디바운서 자체는 리렌더와 무관하게 하나만 유지 — 매 렌더마다 새로 만들면 디바운스가 무의미해진다.
  const persistProgress = useRef(
    debounce((storageKey: string, progress: PersistedProgress) => {
      sessionStorage.setItem(storageKey, JSON.stringify(progress));
    }, PERSIST_DEBOUNCE_MS)
  ).current;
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
    if (stepIndex === "complete" || !currentStep) return;
    const { turnstileToken: _turnstileToken, ...persistableValues } = values as Record<
      string,
      unknown
    >;
    persistProgress(storageKey, { stepId: currentStep.id, values: persistableValues });
  }, [storageKey, stepIndex, currentStep, values, persistProgress]);

  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex === steps.length - 1;
  const progressTotal = steps.filter((step) => step.includeInProgress !== false).length;
  const progressStep =
    stepIndex === "complete"
      ? progressTotal
      : steps.slice(0, stepIndex + 1).filter((step) => step.includeInProgress !== false).length;
  const showProgress =
    stepIndex !== "complete" && currentStep?.includeInProgress !== false && progressTotal > 0;

  const goPrev = () => {
    if (stepIndex === "complete") return;
    setSubmitError(null);
    setAttemptedStepId(null);
    if (isFirstStep) {
      persistProgress.cancel();
      sessionStorage.removeItem(storageKey);
      onExit();
      return;
    }
    setDirection(-1);
    setStepIndex(stepIndex - 1);
  };

  /** 막힌 이유를 보여 주고, 고쳐야 할 첫 칸으로 옮겨 준다. */
  const showIncomplete = async (stepId: string) => {
    setAttemptedStepId(stepId);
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
    if (stepIndex === "complete") {
      onFinish();
      return;
    }
    if (submitting || !currentStep) return;
    if (!currentStep.canProceed(values)) {
      await showIncomplete(currentStep.id);
      return;
    }

    setAttemptedStepId(null);
    setDirection(1);

    if (isLastStep) {
      setSubmitError(null);
      setSubmitting(true);
      try {
        await onComplete();
        persistProgress.cancel();
        sessionStorage.removeItem(storageKey);
        setStepIndex("complete");
      } catch (err) {
        const { title: reason, description } = describeError(err, submitErrorTitle);
        setSubmitError({
          title: reason,
          description: description && `${description} 입력한 내용은 그대로 있어요.`,
        });
        setRetryCount((n) => n + 1);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setStepIndex(stepIndex + 1);
  };

  const incomplete =
    currentStep?.incompleteMessage &&
    attemptedStepId === currentStep.id &&
    !currentStep.canProceed(values)
      ? { title: currentStep.incompleteMessage }
      : null;
  const notice = incomplete ?? submitError;
  const nextLabel = isLastStep
    ? submitting
      ? "제출 중…"
      : submitError
        ? "다시 제출하기"
        : submitLabel
    : "다음";

  return (
    <div className={formColumnClass} ref={columnRef}>
      <div className={stepIndex === "complete" ? "sr-only" : undefined}>
        <div className="flex items-baseline justify-between gap-4 text-body2 text-gray-700">
          <h1 className="min-w-0 truncate font-medium">{title}</h1>
          {showProgress ? (
            <p aria-hidden className="shrink-0 tabular-nums">
              {progressStep}/{progressTotal}
            </p>
          ) : null}
        </div>
        {showProgress ? (
          <StepIndicator step={progressStep} total={progressTotal} className="mt-3" />
        ) : null}
      </div>

      {/* 스텝마다 내용 길이가 달라도 버튼이 크게 움직이지 않도록 높이를 확보해 둔다. */}
      <div className="pt-10 lg:min-h-72 lg:pt-14">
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
            {stepIndex === "complete" ? completeSlot : currentStep?.render(form, { retryCount })}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-auto pt-10 lg:mt-0">
        {notice ? <FormNotice {...notice} /> : null}
        <div className="flex items-center">
          {stepIndex === "complete" ? null : (
            <Button
              size="lg"
              variant="ghost"
              className="-mr-2 -ml-8"
              disabled={submitting}
              onClick={goPrev}
            >
              이전
            </Button>
          )}
          <Button size="lg" className="flex-1" disabled={submitting} onClick={goNext}>
            {stepIndex === "complete" ? completeLabel : nextLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
