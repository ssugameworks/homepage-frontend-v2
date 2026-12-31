import { type AnyFormApi, useStore } from "@tanstack/react-form";
import { debounce } from "es-toolkit";
import { AnimatePresence, motion } from "framer-motion";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { describeError } from "@/shared/api";
import { Button, FormNotice, type FormNoticeProps } from "@/shared/ui";
import { FormCard } from "./FormCard";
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

// 데스크톱 버튼 스타일(Button의 size 프리셋: h-14/rounded-2xl/px-8/py-3.5)을 모바일까지 그대로 쓴다.
// 텍스트 스타일만 typo-subheading/typo-bold로 통일해서 강제한다.
const ctaTextClass = "typo-subheading! typo-bold!";

const ctaButtonClass = ctaTextClass;

// "이전/다음" 버튼 쌍은 Button size="lg"의 기본 폭(w-50, 200px 고정)을 쓰면 좁은 화면에서
// 두 버튼이 나란히 못 들어가고 넘친다. 폭만은 화면 크기에 맞게 유동적으로 둔다.
const pairButtonClass = `w-auto flex-1 ${ctaTextClass}`;

const stepVariants = {
  enter: (direction: 1 | -1) => ({ opacity: 0, x: direction * 16 }),
  center: { opacity: 1, x: 0 },
  exit: (direction: 1 | -1) => ({ opacity: 0, x: direction * -16 }),
};

type FormWizardProps<TFormApi extends AnyFormApi> = {
  form: TFormApi;
  steps: StepDefinition<TFormApi>[];
  title: ReactNode;
  completeSlot: ReactNode;
  submitLabel?: string;
  completeLabel?: string;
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
  completeLabel = "다음",
  submitErrorTitle,
  storageKey,
  onComplete,
  onFinish,
  onExit,
}: FormWizardProps<TFormApi>) {
  const [stepIndex, setStepIndex] = useState<number | "complete">(() => {
    const saved = readProgress(storageKey);
    if (!saved) return 0;
    return resolveRestoredStep(steps, saved.stepId, mergeSavedValues(form, saved));
  });
  const [direction, setDirection] = useState<1 | -1>(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<FormNoticeProps | null>(null);
  // 답하지 않은 채 "다음"을 누른 스텝. 답을 채우거나 스텝을 옮기면 안내도 사라진다.
  const [attemptedStepId, setAttemptedStepId] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [retryCount, setRetryCount] = useState(0);
  const values = useStore(form.store, (state) => state.values);

  // 저장된 입력값 복원 — 마운트 시 한 번만.
  // biome-ignore lint/correctness/useExhaustiveDependencies: 마운트 시 1회만 실행되어야 함
  useEffect(() => {
    const saved = readProgress(storageKey);
    if (saved) restoreValues(form, saved);
  }, []);

  const currentStep = stepIndex === "complete" ? null : steps[stepIndex];

  // 디바운서 자체는 리렌더와 무관하게 하나만 유지 — 매 렌더마다 새로 만들면 디바운스가 무의미해진다.
  const persistProgress = useRef(
    debounce((storageKey: string, progress: PersistedProgress) => {
      sessionStorage.setItem(storageKey, JSON.stringify(progress));
    }, PERSIST_DEBOUNCE_MS)
  ).current;
  useEffect(() => () => persistProgress.cancel(), [persistProgress]);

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
      const invalid = cardRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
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

  const footer =
    stepIndex === "complete" ? (
      <Button size="xl" fullWidth className={ctaButtonClass} onClick={goNext}>
        {completeLabel}
      </Button>
    ) : isFirstStep ? (
      <Button size="xl" fullWidth className={ctaButtonClass} disabled={submitting} onClick={goNext}>
        {nextLabel}
      </Button>
    ) : (
      <div className="flex items-center justify-between gap-4">
        <Button
          size="lg"
          variant="outline"
          className={`${pairButtonClass} font-bold`}
          disabled={submitting}
          onClick={goPrev}
        >
          이전
        </Button>
        <Button
          size="lg"
          className={`${pairButtonClass} font-bold`}
          disabled={submitting}
          onClick={goNext}
        >
          {nextLabel}
        </Button>
      </div>
    );

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-22 short:py-8">
      <div ref={cardRef} className="flex w-full max-w-130 flex-col items-center gap-4">
        {title}

        <FormCard
          footer={
            <>
              {notice ? <FormNotice {...notice} /> : null}
              {footer}
            </>
          }
          className={stepIndex === "complete" ? "h-112 min-h-0" : undefined}
        >
          {showProgress ? (
            <StepIndicator step={progressStep} total={progressTotal} className="mb-6" />
          ) : null}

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
        </FormCard>
      </div>
    </div>
  );
}
