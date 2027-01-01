import {
  ACTIVITY_FIELD_KIND_NAMES,
  type ActivityFieldSpec,
  ActivityFormConfigError,
  toActivityFieldSpec,
} from "./activityForm";
import { dateRange, filesUrl, type NotionPage, richText, title } from "./notion";

/** error는 신청을 막거나 잘못 보이게 하는 문제, warning은 비어 있어도 열 수 있는 문제다. */
export type ActivityProblem = { level: "error" | "warning"; message: string };

const error = (message: string): ActivityProblem => ({ level: "error", message });
const warning = (message: string): ActivityProblem => ({ level: "warning", message });

/** 활동 페이지의 칸에서 고칠 곳을 찾는다. */
export function findActivityProblems(page: NotionPage): ActivityProblem[] {
  const problems: ActivityProblem[] = [];
  const slug = richText("slug", page);
  const apply = dateRange("신청기간", page);

  if (!title("활동명", page).trim()) problems.push(error("활동명을 적어 주세요"));
  if (slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    problems.push(
      error("slug에는 영문 소문자, 숫자, 하이픈만 쓸 수 있어요. 비워 두면 자동으로 정해져요")
    );
  }
  if (!apply.start) {
    problems.push(error("신청기간을 정해 주세요. 비어 있으면 신청하기 버튼이 나오지 않아요"));
  } else if (!apply.end) {
    problems.push(error("신청기간에 종료일을 넣어 주세요. 없으면 하루만 신청할 수 있게 보여요"));
  }
  if (!dateRange("활동기간", page).start) problems.push(warning("활동기간이 비어 있어요"));
  if (!richText("장소", page).trim()) problems.push(warning("장소가 비어 있어요"));
  if (!richText("설명", page).trim()) problems.push(warning("설명이 비어 있어요"));
  if (!filesUrl("포스터", page)) problems.push(warning("포스터가 없어요"));

  return problems;
}

/** 읽을 수 있는 질문은 그대로 돌려주고, 잘못 적은 질문은 몇 번째인지와 함께 알린다. */
export function inspectFieldRows(rows: NotionPage[]): {
  fields: ActivityFieldSpec[];
  problems: ActivityProblem[];
} {
  const fields: ActivityFieldSpec[] = [];
  const problems: ActivityProblem[] = [];

  rows.forEach((row, index) => {
    const label = title("라벨", row).trim();
    const name = label ? `${index + 1}번 질문 "${label}"` : `${index + 1}번 질문`;
    if (!label) problems.push(error(`${name}의 라벨을 적어 주세요`));

    let field: ActivityFieldSpec;
    try {
      field = toActivityFieldSpec(row);
    } catch (cause) {
      if (!(cause instanceof ActivityFormConfigError)) throw cause;
      problems.push(
        error(
          `${name}의 타입을 ${Object.keys(ACTIVITY_FIELD_KIND_NAMES).join(", ")} 중에서 골라 주세요`
        )
      );
      return;
    }
    fields.push(field);

    const isChoice = field.kind === "single_choice" || field.kind === "multi_choice";
    if (isChoice && !field.options?.length) {
      problems.push(error(`${name}의 옵션을 쉼표로 나눠 적어 주세요`));
    }
    if (field.options && new Set(field.options).size !== field.options.length) {
      problems.push(error(`${name}에 같은 옵션이 두 번 있어요`));
    }
    if (field.minLength && field.maxLength && field.minLength > field.maxLength) {
      problems.push(error(`${name}의 최소글자수가 최대글자수보다 커요`));
    }
  });

  return { fields, problems };
}
