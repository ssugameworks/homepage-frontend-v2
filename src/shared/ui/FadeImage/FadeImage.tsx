import { useState } from "react";
import { tv } from "tailwind-variants";

const fadeImage = tv({
  slots: {
    root: "relative overflow-hidden",
    placeholder:
      "skeleton absolute inset-0 transition-[opacity,visibility] duration-500 motion-reduce:transition-none",
    image:
      "relative block w-full transition-opacity duration-500 ease-out motion-reduce:transition-none",
  },
  variants: {
    loaded: {
      true: { placeholder: "invisible opacity-0" },
      false: { image: "opacity-0" },
    },
  },
});

type FadeImageProps = {
  src: string;
  alt: string;
  loading?: "lazy" | "eager";
  onError?: () => void;
  /** 자리의 크기와 모서리. */
  className?: string;
  /** 다 받기 전에만 쓰는 클래스. 원래 비율로 보여 줄 이미지의 자리를 미리 잡을 때 쓴다. */
  loadingClassName?: string;
  imageClassName?: string;
};

/** 받는 동안 스켈레톤을 보여 주고, 다 받으면 이미지로 서서히 바뀐다. 이미 받아 둔 이미지는 바로 보여 준다. */
export function FadeImage({
  src,
  alt,
  loading,
  onError,
  className = "",
  loadingClassName = "",
  imageClassName,
}: FadeImageProps) {
  // 같은 그림의 주소만 바뀔 때 깜빡이지 않도록, 한 번 보인 뒤에는 스켈레톤으로 돌아가지 않는다.
  const [loaded, setLoaded] = useState(false);
  const { root, placeholder, image } = fadeImage({ loaded });

  return (
    <div className={root({ className: `${className} ${loaded ? "" : loadingClassName}` })}>
      <span aria-hidden className={placeholder()} />
      <img
        ref={(img) => {
          if (img?.complete && img.naturalWidth > 0) setLoaded(true);
        }}
        src={src}
        alt={alt}
        loading={loading}
        onLoad={() => setLoaded(true)}
        onError={onError}
        className={image({ className: imageClassName })}
      />
    </div>
  );
}
