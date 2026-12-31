/** 한 화면에 질문 하나만 묻는 폼에서, 지금 답할 질문의 글자 모양. 그 화면에서 가장 크게 보인다. */
export const questionTitleClass =
  "block text-pretty font-bold text-2xl text-primary-950 leading-snug tracking-dense lg:text-3xl lg:leading-snug";

/** 입력칸 라벨. field는 칸이 여럿일 때의 이름표, question은 칸이 하나뿐일 때의 질문이다. */
export const fieldLabelClass = {
  field: "mb-2 block font-medium text-body1 text-primary-950",
  question: `mb-6 lg:mb-8 ${questionTitleClass}`,
} as const;

/** 줄 전체를 누를 수 있는 선택지. 고른 줄은 테두리와 바탕으로 드러난다. */
export const choiceRowClass =
  "min-h-14 w-full rounded-2xl border-2 border-gray-200 border-solid px-4 py-3 transition-colors duration-150 hover:border-gray-300 has-checked:border-primary-600 has-checked:bg-primary-600/5";
