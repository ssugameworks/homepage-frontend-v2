import { activitySlug, dateOnly, dateRange, type NotionPage, richText, title } from "./notion";
import { posterUrl } from "./poster";

export type ActivityListItem = {
  id: string;
  slug: string;
  title: string;
  applyStartDate: string;
  applyEndDate: string;
  activityStartDate: string;
  activityEndDate: string;
  location: string;
  description: string;
  imageUrl: string;
};

export function toActivityListItem(page: NotionPage): ActivityListItem {
  const applyPeriod = dateRange("신청기간", page);
  const activityPeriod = dateRange("활동기간", page);
  const applyStartDate = dateOnly(applyPeriod.start);
  const activityStartDate = dateOnly(activityPeriod.start);

  return {
    id: page.id,
    slug: activitySlug(page),
    title: title("활동명", page),
    applyStartDate,
    applyEndDate: applyPeriod.end ? dateOnly(applyPeriod.end) : applyStartDate,
    activityStartDate,
    activityEndDate: activityPeriod.end ? dateOnly(activityPeriod.end) : activityStartDate,
    location: richText("장소", page),
    description: richText("설명", page),
    imageUrl: posterUrl(page),
  };
}
