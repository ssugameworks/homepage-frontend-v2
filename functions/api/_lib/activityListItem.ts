import {
  activitySlug,
  applyPeriod,
  dateOnly,
  dateRange,
  isClosedByHand,
  type NotionPage,
  richText,
  title,
} from "./notion";
import { posterUrl } from "./poster";

export type ActivityListItem = {
  id: string;
  slug: string;
  title: string;
  /** KST 날짜. 노션에 시각까지 적었으면 "2026-01-11T15:00"처럼 뒤에 붙는다. */
  applyStartDate: string;
  applyEndDate: string;
  /** 신청기간이 남았어도 운영진이 마감했는지. */
  isClosed: boolean;
  activityStartDate: string;
  activityEndDate: string;
  location: string;
  description: string;
  imageUrl: string;
};

export function toActivityListItem(page: NotionPage): ActivityListItem {
  const apply = applyPeriod(page);
  const activityPeriod = dateRange("활동기간", page);
  const activityStartDate = dateOnly(activityPeriod.start);

  return {
    id: page.id,
    slug: activitySlug(page),
    title: title("활동명", page),
    applyStartDate: apply.start,
    applyEndDate: apply.end,
    isClosed: isClosedByHand(page),
    activityStartDate,
    activityEndDate: activityPeriod.end ? dateOnly(activityPeriod.end) : activityStartDate,
    location: richText("장소", page),
    description: richText("설명", page),
    imageUrl: posterUrl(page),
  };
}
