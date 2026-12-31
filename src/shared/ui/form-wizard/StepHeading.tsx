import type { ReactNode } from "react";
import { questionTitleClass } from "../questionTitle";

type StepHeadingProps = {
  /** 선택지 묶음이 `aria-labelledby`로 가리킬 id. */
  id?: string;
  title: ReactNode;
  description?: ReactNode;
};

/** 스텝의 질문. 입력칸이 하나뿐이면 이 대신 입력칸의 `labelStyle="question"`을 쓴다. */
export function StepHeading({ id, title, description }: StepHeadingProps) {
  return (
    <div>
      <h2 id={id} className={questionTitleClass}>
        {title}
      </h2>
      {description ? (
        <p className="mt-2 text-pretty text-body1 text-gray-700">{description}</p>
      ) : null}
    </div>
  );
}
