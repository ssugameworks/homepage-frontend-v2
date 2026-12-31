import type { AnyFieldApi } from "@tanstack/react-form";
import type { ReactNode } from "react";
import { z } from "zod";
import { emailSchema, phoneSchema, urlSchema } from "@/shared/lib";
import {
  Checkbox,
  FieldHint,
  questionTitleClass,
  Radio,
  RadioGroup,
  TextArea,
  TextField,
} from "@/shared/ui";
import type { FieldKind, FieldSpec } from "./types";

type FieldKindDef = {
  /** message는 보여 줄 오류. 없으면 질문의 힌트를 보여 준다. */
  render: (
    field: AnyFieldApi,
    spec: FieldSpec,
    message?: string,
    /** 입력칸 위에 띄울 안내. 긴 답변 칸만 쓴다. */
    overlay?: ReactNode
  ) => ReactNode;
  schema: (spec: FieldSpec) => z.ZodType;
};

/** 필수 질문의 라벨에 빨간 별표를 덧붙인다. */
function fieldLabel(spec: FieldSpec): ReactNode {
  if (!spec.required) return spec.label;
  return (
    <>
      {spec.label} <span className="text-accent-red">*</span>
    </>
  );
}

function shortTextRenderer(field: AnyFieldApi, spec: FieldSpec, message?: string) {
  return (
    <TextField
      label={fieldLabel(spec)}
      labelStyle="question"
      name={spec.id}
      placeholder="내용을 입력해 주세요"
      value={field.state.value ?? ""}
      onChange={(e) => field.handleChange(e.target.value)}
      onBlur={field.handleBlur}
      hint={message ?? spec.hint}
      state={message ? "error" : "default"}
      autoFocus
    />
  );
}

function shortTextSchema(spec: FieldSpec) {
  const base = z.string();
  return spec.required ? base.trim().min(1, "답변을 입력해 주세요") : base;
}

function longTextRenderer(
  field: AnyFieldApi,
  spec: FieldSpec,
  message?: string,
  overlay?: ReactNode
) {
  const value: string = field.state.value ?? "";
  return (
    <TextArea
      label={fieldLabel(spec)}
      labelStyle="question"
      name={spec.id}
      placeholder="내용을 입력해 주세요"
      value={value}
      onChange={(e) => field.handleChange(e.target.value)}
      onBlur={field.handleBlur}
      hint={message ?? spec.hint}
      state={message ? "error" : "default"}
      maxLength={spec.maxLength}
      overlay={overlay}
      autoFocus
    />
  );
}

function longTextSchema(spec: FieldSpec) {
  return z
    .string()
    .trim()
    .superRefine((value, context) => {
      if (value.length === 0) {
        if (spec.required) {
          context.addIssue({ code: "custom", message: "답변을 입력해 주세요" });
        }
        return;
      }
      if (spec.minLength != null && value.length < spec.minLength) {
        context.addIssue({
          code: "custom",
          message: `최소 ${spec.minLength}자 이상 입력해 주세요`,
        });
      }
      if (spec.maxLength != null && value.length > spec.maxLength) {
        context.addIssue({
          code: "custom",
          message: `최대 ${spec.maxLength}자까지 입력할 수 있어요`,
        });
      }
    });
}

function singleChoiceRenderer(field: AnyFieldApi, spec: FieldSpec, message?: string) {
  const labelId = `${spec.id}-label`;
  const hintText = message ?? spec.hint;
  const hintId = hintText ? `${spec.id}-hint` : undefined;
  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <div className="flex flex-col">
        <h2 id={labelId} className={questionTitleClass}>
          {fieldLabel(spec)}
        </h2>
        <FieldHint id={hintId} state={message ? "error" : "default"}>
          {hintText}
        </FieldHint>
      </div>
      <RadioGroup
        aria-invalid={message ? true : undefined}
        aria-labelledby={labelId}
        aria-describedby={hintId}
      >
        {(spec.options ?? []).map((option, index) => (
          <Radio
            key={option}
            name={spec.id}
            value={option}
            label={option}
            checked={field.state.value === option}
            onChange={() => field.handleChange(option)}
            autoFocus={index === 0}
          />
        ))}
      </RadioGroup>
    </div>
  );
}

function choiceSchema(spec: FieldSpec) {
  const options = spec.options ?? [];
  return z
    .string()
    .nullable()
    .superRefine((value, context) => {
      if (!value) {
        if (spec.required) context.addIssue({ code: "custom", message: "하나를 골라 주세요" });
        return;
      }
      if (options.length > 0 && !options.includes(value)) {
        context.addIssue({ code: "custom", message: "목록에 있는 답을 골라 주세요" });
      }
    });
}

function multiChoiceRenderer(field: AnyFieldApi, spec: FieldSpec, message?: string) {
  const labelId = `${spec.id}-label`;
  const values: string[] = field.state.value ?? [];
  const hintText = message ?? spec.hint;
  const hintId = hintText ? `${spec.id}-hint` : undefined;
  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <div className="flex flex-col">
        <h2 id={labelId} className={questionTitleClass}>
          {fieldLabel(spec)}
        </h2>
        <FieldHint id={hintId} state={message ? "error" : "default"}>
          {hintText}
        </FieldHint>
      </div>
      <fieldset
        aria-invalid={message ? true : undefined}
        aria-labelledby={labelId}
        aria-describedby={hintId}
        className="m-0 flex flex-col gap-3 border-0 p-0"
      >
        {(spec.options ?? []).map((option, index) => {
          const checked = values.includes(option);
          return (
            <Checkbox
              row
              key={option}
              name={spec.id}
              value={option}
              label={option}
              checked={checked}
              onChange={() =>
                field.handleChange(
                  checked ? values.filter((item) => item !== option) : [...values, option]
                )
              }
              autoFocus={index === 0}
            />
          );
        })}
      </fieldset>
    </div>
  );
}

function multiChoiceSchema(spec: FieldSpec) {
  const base = z.array(z.string());
  return spec.required ? base.min(1, "하나 이상 골라 주세요") : base;
}

function urlFieldSchema(spec: FieldSpec) {
  return spec.required ? urlSchema : z.union([z.literal(""), urlSchema]);
}

function phoneFieldSchema(spec: FieldSpec) {
  return spec.required ? phoneSchema : z.union([z.literal(""), phoneSchema]);
}

function emailFieldSchema(spec: FieldSpec) {
  return spec.required ? emailSchema : z.union([z.literal(""), emailSchema]);
}

// Record<FieldKind, ...>로 못박아 두어, FIELD_KIND_VALUES(model/types.ts)에 종류를 추가/삭제하고
// 여기 구현을 맞춰주지 않으면 타입 에러로 바로 드러난다 (기존 Record<string, ...>는 이걸 못 잡았다).
export const FIELD_KINDS = {
  short_text: { render: shortTextRenderer, schema: shortTextSchema },
  long_text: { render: longTextRenderer, schema: longTextSchema },
  single_choice: { render: singleChoiceRenderer, schema: choiceSchema },
  multi_choice: { render: multiChoiceRenderer, schema: multiChoiceSchema },
  url: { render: shortTextRenderer, schema: urlFieldSchema },
  phone: { render: shortTextRenderer, schema: phoneFieldSchema },
  email: { render: shortTextRenderer, schema: emailFieldSchema },
} satisfies Record<FieldKind, FieldKindDef>;

export function canProceedField(kind: FieldKind, spec: FieldSpec, value: unknown) {
  return FIELD_KINDS[kind].schema(spec).safeParse(value).success;
}
