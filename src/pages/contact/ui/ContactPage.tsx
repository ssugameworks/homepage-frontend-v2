import { ArrowRight } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Link } from "react-router-dom";
import { useSiteSettings } from "@/entities/site-setting";
import { INSTAGRAM_DM, ROUTES, SOCIAL_CHANNELS } from "@/shared/config";
import { CopyButton } from "@/shared/ui";

const addressClass =
  "break-all font-medium text-primary-950 text-subheading underline-offset-4 hover:underline";

/** 용건 하나와 그 용건을 보낼 곳 하나. */
function Topic({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col items-start border-gray-300 border-t pt-6 lg:pt-8">
      <h2 className="font-bold text-heading3 text-primary-950 tracking-dense lg:text-heading2">
        {title}
      </h2>
      <p className="mt-2 text-pretty break-keep text-body1 text-gray-700">{description}</p>
      {children}
    </section>
  );
}

function EmailAddress() {
  const { data: settings, isPending } = useSiteSettings();
  const [copyFailed, setCopyFailed] = useState(false);

  if (isPending) {
    return (
      <div
        role="status"
        aria-label="이메일을 불러오고 있어요"
        className="skeleton mt-6 h-7 w-60 max-w-full rounded-md lg:mt-8"
      />
    );
  }
  const email = settings?.contactEmail;
  if (!email) {
    return (
      <p role="alert" className="mt-6 text-body1 text-primary-950 lg:mt-8">
        이메일을 불러오지 못했어요. Instagram DM으로 물어봐 주세요.
      </p>
    );
  }
  return (
    <>
      <a href={`mailto:${email}`} className={`mt-6 lg:mt-8 ${addressClass}`}>
        {email}
      </a>
      <div className="mt-4">
        <CopyButton text={email} label="이메일 복사" size="md" onFail={setCopyFailed} />
      </div>
      {copyFailed ? (
        <p role="alert" className="mt-3 text-accent-red text-body2">
          복사하지 못했어요. 주소를 직접 선택해서 복사해 주세요.
        </p>
      ) : null}
    </>
  );
}

/**
 * 채널이 아니라 용건으로 나눈다. 가입을 고민하는 학생은 DM으로, 제안하려는 외부 사람은 이메일로 간다.
 * 개인정보처리방침과 동의서가 이 이메일로 철회와 삭제를 요청하라고 안내하므로 이메일을 빼지 않는다.
 * 디스코드는 부원 전용이라 여기서 안내하지 않는다.
 */
export default function ContactPage() {
  return (
    <div className="mx-auto w-full max-w-268 px-6 pt-10 pb-20 lg:pt-20 lg:pb-32">
      <h1 className="font-bold text-3xl text-primary-950 leading-tight tracking-dense lg:text-5xl lg:leading-tight">
        무엇을 도와드릴까요?
      </h1>

      <div className="mt-10 grid gap-14 lg:mt-16 lg:grid-cols-2 lg:gap-12">
        <Topic title="가입과 활동이 궁금해요" description="Instagram DM으로 편하게 물어보세요.">
          <a
            href={SOCIAL_CHANNELS.instagram.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`mt-6 lg:mt-8 ${addressClass}`}
          >
            @{INSTAGRAM_DM.handle}
            <span className="sr-only"> Instagram, 새 탭에서 열려요</span>
          </a>
          <a
            href={INSTAGRAM_DM.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex h-12 items-center justify-center rounded-full bg-primary-600 px-6 font-medium text-body1 text-white transition-colors hover:bg-primary-700"
          >
            DM 보내기
            <span className="sr-only">, 새 탭에서 열려요</span>
          </a>
          <Link
            to={{ pathname: ROUTES.HOME, hash: "faq" }}
            className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-medium text-body1 text-primary-600 underline-offset-4 hover:underline"
          >
            자주 묻는 질문 먼저 보기
            <ArrowRight aria-hidden className="size-4.5" />
          </Link>
        </Topic>

        <Topic
          title="제안이나 요청이 있어요"
          description="협찬, 대회, 운영, 개인정보에 관한 내용은 이메일로 보내 주세요."
        >
          <EmailAddress />
        </Topic>
      </div>
    </div>
  );
}
