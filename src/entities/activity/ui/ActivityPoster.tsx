import { useState } from "react";
import { IconLogoMark } from "@/shared/assets";
import { FadeImage } from "@/shared/ui";

type ActivityPosterProps = {
  imageUrl: string;
  /** 너비와 모서리. 비율은 인스타그램 게시물과 같은 4:5이고, self-stretch를 주면 옆 내용만큼 늘어난다. */
  className?: string;
};

/** 활동 포스터. 바로 옆에 제목이 있어서 대체 텍스트는 비워 둔다. 포스터가 없거나 불러오지 못하면 로고를 보여 준다. */
export default function ActivityPoster({ imageUrl, className = "" }: ActivityPosterProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (imageUrl && imageUrl !== failedUrl) {
    return (
      <FadeImage
        src={imageUrl}
        alt=""
        loading="lazy"
        onError={() => setFailedUrl(imageUrl)}
        className={`aspect-4/5 shrink-0 ${className}`}
        imageClassName="absolute inset-0 h-full object-cover"
      />
    );
  }

  return (
    <div
      className={`flex aspect-4/5 shrink-0 items-center justify-center overflow-hidden bg-primary-950 ${className}`}
    >
      <IconLogoMark aria-hidden className="w-2/5 text-white/20" />
    </div>
  );
}
