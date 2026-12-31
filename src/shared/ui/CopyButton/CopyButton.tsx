import { useRef, useState } from "react";
import { Button, type ButtonProps } from "../Button";

type CopyButtonProps = {
  /** 복사할 글 */
  text: string;
  /** 복사하기 전에 보이는 글자. 무엇을 복사하는지 적는다. */
  label: string;
  size?: ButtonProps["size"];
  /** 복사하지 못하면 true, 다시 성공하면 false. 부르는 쪽에서 직접 복사하도록 안내한다. */
  onFail: (failed: boolean) => void;
};

/** 누르면 글을 복사하고, 잠깐 "복사했어요"로 바뀐다. */
export function CopyButton({ text, label, size = "sm", onFail }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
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
    <Button variant="outline" size={size} onClick={handleCopy}>
      <span aria-live="polite">{copied ? "복사했어요" : label}</span>
    </Button>
  );
}
