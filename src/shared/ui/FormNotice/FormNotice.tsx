export type FormNoticeProps = { title: string; description?: string };

/** 다음으로 넘어가지 못한 이유. 누른 버튼 바로 위에 둬서 스크롤 없이 보이게 한다. */
export function FormNotice({ title, description }: FormNoticeProps) {
  return (
    <div role="alert" className="mb-4">
      <p className="text-pretty font-bold text-accent-red">{title}</p>
      {description ? (
        <p className="mt-1 text-pretty text-body2 text-gray-700">{description}</p>
      ) : null}
    </div>
  );
}
