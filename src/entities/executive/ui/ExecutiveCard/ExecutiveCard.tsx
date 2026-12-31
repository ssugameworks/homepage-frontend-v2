import { FlipCard } from "../FlipCard";
import type { ExecutiveCardProps } from "./ExecutiveCard.types";

export function ExecutiveCard({ executive, className }: ExecutiveCardProps) {
  const { name, role, department, studentId, frontImageUrl, backImageUrl } = executive;

  return (
    <FlipCard
      label={`${name} ${role} 카드, 탭하면 상세 정보가 표시됩니다`}
      className={className}
      front={
        // Front: Figma에서 내보낸 명함 이미지가 있으면 그대로 쓰고, 없으면 텍스트로 그린다.
        // TAP 배지만 실제 인터랙션 힌트를 위해 HTML로 위에 얹는다
        <div className="relative size-full bg-[#080d15]">
          {frontImageUrl ? (
            <img
              src={frontImageUrl}
              alt={`${name} ${role} 명함 앞면`}
              className="pointer-events-none absolute inset-0 size-full object-cover"
            />
          ) : (
            <span className="absolute inset-0 flex flex-col justify-center gap-[1cqw] px-[8cqw] text-surface-white leading-normal">
              <span className="text-[4.5cqw]">{role}</span>
              <span className="font-bold text-[8cqw]">{name}</span>
            </span>
          )}
          <span className="absolute top-[68.2%] left-[81.4%] flex aspect-square w-[11%] items-center justify-center rounded-full bg-white/15 font-medium text-[3.46cqw] text-surface-white leading-none lg:text-[2.86cqw]">
            TAP
          </span>
        </div>
      }
      back={
        // Back: 이미지가 없으면 소속과 학번을 텍스트로 보여준다
        <div className="relative size-full bg-[#031838]">
          {backImageUrl ? (
            <img
              src={backImageUrl}
              alt={`${name} ${role} 명함 뒷면`}
              className="pointer-events-none absolute inset-0 size-full object-cover"
            />
          ) : (
            <span className="absolute inset-0 flex flex-col justify-center gap-[1cqw] px-[8cqw] text-surface-white leading-normal">
              <span className="text-[4.5cqw]">{department}</span>
              <span className="font-bold text-[8cqw]">{studentId}</span>
            </span>
          )}
        </div>
      }
    />
  );
}
