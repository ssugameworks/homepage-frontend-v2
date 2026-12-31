import {
  type ChangeEvent,
  type ReactNode,
  type TextareaHTMLAttributes,
  useId,
  useState,
} from "react";
import { tv } from "tailwind-variants";
import { FieldHint } from "../FieldHint";
import { fieldLabelClass } from "../questionTitle";

export type TextAreaState = "default" | "error";

export type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: ReactNode;
  /** 질문이 하나뿐인 스텝이면 "question"으로 라벨을 그 화면의 제목으로 키운다. */
  labelStyle?: "field" | "question";
  state?: TextAreaState;
  /** 도움말 또는 에러 메시지. textarea의 `aria-describedby`에 자동 연결된다. */
  hint?: string;
  /** 글자 수 카운터 분모. 생략하면 `maxLength`를 그대로 쓴다. */
  maxLengthDisplay?: number;
  /** 입력칸 위에 겹쳐 띄울 안내. absolute로 놓는다. */
  overlay?: ReactNode;
};

function initialLength(value: TextAreaProps["value"], defaultValue: TextAreaProps["defaultValue"]) {
  if (typeof value === "string") return value.length;
  if (typeof value === "number") return String(value).length;
  if (typeof defaultValue === "string") return defaultValue.length;
  if (typeof defaultValue === "number") return String(defaultValue).length;
  return 0;
}

const textArea = tv({
  slots: {
    base: "flex w-full flex-col items-start",
    textarea: [
      "h-60 w-full resize-none rounded-2xl border-2 border-solid bg-transparent px-4 py-3.5 lg:h-72",
      "typo-subheading typo-medium text-primary-950 outline-none transition-colors duration-150",
      "placeholder:font-medium placeholder:text-gray-400",
    ],
    counter: "",
  },
  variants: {
    state: {
      default: {
        textarea:
          "border-gray-200 hover:border-[color:var(--color-button-outline)]/50 focus:border-[color:var(--color-button-outline)]",
        counter: "text-gray-700",
      },
      error: {
        textarea: "border-accent-red hover:border-accent-red/70",
        counter: "text-accent-red",
      },
    },
  },
  defaultVariants: {
    state: "default",
  },
});

/**
 * 라벨 + textarea + 글자 수 카운터 + 힌트/에러 메시지가 한 세트인 여러 줄 입력 필드.
 *
 * @example
 * <TextArea label="지원 동기" maxLength={150} state={isError ? "error" : "default"} />
 */
export function TextArea({
  label,
  labelStyle = "field",
  state = "default",
  hint,
  maxLengthDisplay,
  overlay,
  className,
  id,
  value,
  defaultValue,
  onChange,
  ...rest
}: TextAreaProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const counterMax =
    maxLengthDisplay ?? (typeof rest.maxLength === "number" ? rest.maxLength : undefined);
  const counterId = typeof counterMax === "number" ? `${fieldId}-counter` : undefined;
  const describedBy = [hintId, counterId].filter(Boolean).join(" ") || undefined;
  const isControlled = value !== undefined;
  const [uncontrolledLength, setUncontrolledLength] = useState(() =>
    initialLength(value, defaultValue)
  );
  const length = isControlled ? initialLength(value, undefined) : uncontrolledLength;
  const { base, textarea: textareaClass, counter } = textArea({ state });

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    if (!isControlled) {
      setUncontrolledLength(event.target.value.length);
    }
    onChange?.(event);
  };

  return (
    <div className={base({ className })}>
      {label ? (
        <label htmlFor={fieldId} className={fieldLabelClass[labelStyle]}>
          {label}
        </label>
      ) : null}
      <div className="relative flex w-full">
        <textarea
          id={fieldId}
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
          aria-invalid={state === "error" || undefined}
          aria-describedby={describedBy}
          className={textareaClass()}
          {...rest}
        />
        {overlay}
      </div>
      <div className="flex w-full items-start justify-between gap-4">
        <div className="min-w-0">
          <FieldHint id={hintId} state={state}>
            {hint}
          </FieldHint>
        </div>
        {typeof counterMax === "number" ? (
          // FieldHint와 글자 크기, 위 여백이 같아야 한 줄에 놓인다.
          <p id={counterId} className={`shrink-0 pt-2 text-body2 tabular-nums ${counter()}`}>
            {length}/{counterMax}
          </p>
        ) : null}
      </div>
    </div>
  );
}
