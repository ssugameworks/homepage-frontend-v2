import { useSiteSettings } from "@/entities/site-setting";
import { SOCIAL_CHANNELS } from "@/shared/config";

function ContactEmail() {
  const { data: settings, isPending } = useSiteSettings();

  if (isPending) {
    return (
      <div
        role="status"
        aria-label="이메일을 불러오고 있어요"
        className="h-8 w-72 max-w-full animate-pulse rounded-md bg-gray-200 motion-reduce:animate-none"
      />
    );
  }
  if (!settings?.contactEmail) {
    return (
      <p role="alert" className="typo-body1 text-text-primary">
        이메일을 불러오지 못했어요. 아래 채널로 문의해 주세요.
      </p>
    );
  }
  return (
    <a
      href={`mailto:${settings.contactEmail}`}
      className="typo-heading3 typo-bold w-fit break-all text-primary-600 underline underline-offset-4"
    >
      {settings.contactEmail}
    </a>
  );
}

export default function ContactPage() {
  return (
    <div className="min-h-[60vh] bg-surface-white">
      <div className="mx-auto flex w-full max-w-220 flex-col gap-10 px-5 py-16 lg:px-0 lg:py-20">
        <div className="flex flex-col gap-2">
          <h1 className="typo-heading2 text-text-primary lg:typo-heading1">문의</h1>
          <p className="typo-body1 text-text-secondary">
            가입, 활동, 개인정보 관련 문의는 이메일로 보내주세요.
          </p>
        </div>

        <ContactEmail />

        <section className="flex flex-col gap-3">
          <h2 className="typo-subheading typo-bold text-text-primary">다른 채널</h2>
          <ul className="flex flex-wrap gap-x-6 gap-y-3">
            {Object.values(SOCIAL_CHANNELS).map((channel) => (
              <li key={channel.name}>
                <a
                  href={channel.href}
                  className="typo-body1 text-text-secondary underline underline-offset-4"
                >
                  {channel.name}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
