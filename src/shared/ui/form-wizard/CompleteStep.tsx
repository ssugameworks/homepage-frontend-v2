import { IconCheckCircle } from "@/shared/assets";
import { questionTitleClass } from "../questionTitle";

type CompleteStepProps = {
  title: string;
  subtitle: string;
};

export function CompleteStep({ title, subtitle }: CompleteStepProps) {
  return (
    <div className="lg:pt-10">
      <IconCheckCircle aria-hidden className="size-14" />
      <h2 className={`mt-8 ${questionTitleClass}`}>{title}</h2>
      <p className="mt-2 text-gray-700 text-subheading">{subtitle}</p>
    </div>
  );
}
