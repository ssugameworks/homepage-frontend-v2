import { useEffect, useState } from "react";
import { tv } from "tailwind-variants";
import TooltipTail from "@/shared/assets/icons/tooltip-tail.svg";
import { formatTimeLeft, isLastMinutes } from "../lib/deadline";

const time = tv({
  // 글자 크기를 바꾸는 움직임은 인라인 요소에 먹지 않아서 inline-block으로 둔다.
  base: "inline-block tabular-nums transition-colors duration-300",
  variants: {
    urgent: {
      true: "animate-heartbeat text-accent-red motion-reduce:animate-none",
      false: "text-primary-600",
    },
  },
});

/**
 * 마감 12시간 전부터 신청하기 버튼 위에 남은 시간을 보여 주는 말풍선. 10분 전부터는 시간만 빨간색으로 바뀌고 두근거린다.
 * 본문을 먼저 읽을 수 있게 조금 뒤에 튀어나온다. 띄워 두므로 나타나도 아래 문구와 버튼은 움직이지 않는다.
 * 1초마다 바뀌는 값이 페이지 전체를 다시 그리지 않도록 따로 두고, 마감되는 순간만 밖에 알린다.
 */
export function DeadlineBubble({ deadline, onExpire }: { deadline: number; onExpire: () => void }) {
  const [now, setNow] = useState(Date.now);
  const expired = now >= deadline;

  useEffect(() => {
    if (expired) {
      onExpire();
      return;
    }
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [expired, onExpire]);

  const timeLeft = formatTimeLeft(deadline, now);
  if (!timeLeft) return null;

  return (
    // timer 역할은 바뀔 때마다 읽지 않아서, 스크린리더가 매초 끼어들지 않는다.
    // 그림자는 몸통과 꼬리가 한 덩어리로 보이도록 바깥에서 한 번만 준다.
    <div
      role="timer"
      className="fade-in zoom-in-50 -translate-x-1/2 absolute top-2 left-1/2 flex origin-bottom animate-in flex-col items-center drop-shadow-[0_4px_14px_rgba(0,12,30,0.14)] delay-700 duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] fill-mode-backwards motion-reduce:animate-none"
    >
      <p className="flex min-h-13.5 items-center gap-1.5 whitespace-nowrap rounded-[18px] bg-white px-5.5 py-3 font-bold text-[#000c1e]/80 text-[19px] leading-normal">
        마감까지 <span className={time({ urgent: isLastMinutes(deadline, now) })}>{timeLeft}</span>
      </p>
      <img src={TooltipTail} alt="" className="-mt-px" />
    </div>
  );
}
