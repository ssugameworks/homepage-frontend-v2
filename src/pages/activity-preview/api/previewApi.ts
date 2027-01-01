import { z } from "zod";
import { activityListItemSchema } from "@/entities/activity";
import { notionFieldSpecSchema } from "@/features/apply-form";
import { apiGetValidated } from "@/shared/api";

const activityPreviewSchema = z.object({
  isDraft: z.boolean(),
  activity: activityListItemSchema,
  fields: z.array(notionFieldSpecSchema),
  problems: z.array(
    z.object({
      level: z.enum(["error", "warning"]),
      message: z.string(),
      /** 고칠 노션 페이지와 칸. order가 있으면 몇 번째 질문이다. */
      pageId: z.string(),
      order: z.number().optional(),
      title: z.string(),
      column: z.string(),
      value: z.string(),
      mark: z.string().optional(),
    })
  ),
});

export type ActivityPreview = z.infer<typeof activityPreviewSchema>;

export function fetchActivityPreview(id: string): Promise<ActivityPreview> {
  return apiGetValidated(
    `/preview/${encodeURIComponent(id)}`,
    activityPreviewSchema,
    "미리보기를 불러오지 못했어요"
  );
}
