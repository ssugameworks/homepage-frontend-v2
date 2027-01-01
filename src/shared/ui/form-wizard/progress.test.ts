import { type AnyFormApi, FormApi } from "@tanstack/react-form";
import { describe, expect, it } from "vitest";
import { getAskedSteps, resolveRestoredStep, restoreValues } from "./progress";
import type { StepDefinition } from "./types";

const defaultValues = { name: "", paid: false, token: "" };
const saved = { stepId: "pay", values: { name: "김게임", paid: false } };

const step = (
  id: string,
  canProceed: StepDefinition<AnyFormApi>["canProceed"]
): StepDefinition<AnyFormApi> => ({ id, render: () => null, canProceed });

const steps = [
  step("name", (v) => v.name !== ""),
  step("pay", (v) => v.paid),
  step("captcha", (v) => v.token !== ""),
];

describe("restoreValues", () => {
  it("복원한 값이 이후 리렌더의 form.update()에도 유지된다", () => {
    const form = new FormApi({ defaultValues }) as unknown as AnyFormApi;
    form.mount();
    restoreValues(form, saved);
    form.update({ defaultValues });
    expect(form.state.values).toEqual({ name: "김게임", paid: false, token: "" });
  });
});

describe("getAskedSteps", () => {
  it("답에 따라 건너뛸 스텝을 뺀다", () => {
    const conditional = { ...step("extra", () => true), isAsked: (v: { paid: boolean }) => v.paid };
    const ids = (paid: boolean) =>
      getAskedSteps([...steps, conditional], { ...defaultValues, paid }).map(({ id }) => id);
    expect(ids(false)).toEqual(["name", "pay", "captcha"]);
    expect(ids(true)).toEqual(["name", "pay", "captcha", "extra"]);
  });
});

describe("resolveRestoredStep", () => {
  it("앞 단계가 모두 채워져 있으면 저장된 스텝으로 돌아간다", () => {
    expect(resolveRestoredStep(steps, "pay", { ...defaultValues, ...saved.values })).toBe(1);
  });

  it("앞 단계 값이 비어 있으면 그 단계로 보낸다", () => {
    expect(resolveRestoredStep(steps, "captcha", defaultValues)).toBe(0);
  });

  it("없어진 스텝이면 처음부터 시작한다", () => {
    expect(resolveRestoredStep(steps, "removed", { ...defaultValues, name: "김게임" })).toBe(0);
  });
});
