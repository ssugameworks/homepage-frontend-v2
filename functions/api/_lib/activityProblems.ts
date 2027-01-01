import {
  ACTIVITY_FIELD_KIND_NAMES,
  type ActivityFieldSpec,
  ActivityFormConfigError,
  isChoiceField,
  NOTION_RICH_TEXT_LIMIT,
  readActivityField,
  toActivityFieldSpec,
} from "./activityForm";
import {
  applyPeriod,
  applyStatus,
  dateOnly,
  dateRange,
  filesUrl,
  type NotionPage,
  richText,
  select,
  title,
} from "./notion";

/** error는 신청을 막거나 잘못 보이게 하는 문제, warning은 그대로 열 수 있지만 한 번 볼 문제다. */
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

  return [...problems, ...findDateProblems(page)];
}

/** 날짜는 모두 적었지만 뜻대로 열리지 않을 수 있는 경우를 찾는다. */
function findDateProblems(page: NotionPage): ActivityProblem[] {
  const applyEnd = dateRange("신청기간", page).end;
  if (!applyEnd) return [];
  const problems: ActivityProblem[] = [];
  const activity = dateRange("활동기간", page);
  const activityEnd = activity.end ?? activity.start;

  if (applyPeriod(page).end.endsWith("T00:00")) {
    problems.push(
      warning("신청이 마지막 날 0시에 끝나서 그날은 신청할 수 없어요. 종료 시각을 확인해 주세요")
    );
  }
  if (select("상태", page) !== "마감" && applyStatus(page) === "closed") {
    problems.push(warning("신청기간이 이미 지나서 신청을 받지 않아요"));
  }
  if (activityEnd && dateOnly(activityEnd) < dateOnly(applyEnd)) {
    problems.push(warning("활동이 신청 마감보다 먼저 끝나요. 날짜를 확인해 주세요"));
  }
  return problems;
}

/** 표 아래를 눌러 생긴 빈 줄. */
function isBlankRow(row: NotionPage): boolean {
  return !title("라벨", row).trim() && !select("타입", row);
}

/** 결과 표에서 어느 질문인지 헷갈리지 않게 같은 라벨을 찾는다. */
function findRepeatedLabels(rows: NotionPage[]): ActivityProblem[] {
  const labels = rows.map((row) => title("라벨", row).trim()).filter(Boolean);
  const repeated = new Set(labels.filter((label, index) => labels.indexOf(label) !== index));
  return [...repeated].map((label) =>
    warning(`라벨이 "${label}"인 질문이 여러 개예요. 결과에서 헷갈리지 않게 다르게 적어 주세요`)
  );
}

/** 순서가 비었거나 겹치면 질문이 뜻대로 놓이지 않을 수 있다. */
function findOrderProblems(rows: NotionPage[]): ActivityProblem[] {
  const orders = rows.map(
    (row) => (row.properties.순서 as { number?: number | null } | undefined)?.number ?? null
  );
  const problems: ActivityProblem[] = [];
  const blanks = rows.flatMap((row, index) =>
    orders[index] === null && !isBlankRow(row) ? [`${index + 1}번`] : []
  );
  if (blanks.length > 0) {
    problems.push(warning(`${blanks.join(", ")} 질문의 순서가 비어 있어요`));
  }
  const filled = orders.filter((order) => order !== null);
  const repeated = new Set(filled.filter((order, index) => filled.indexOf(order) !== index));
  if (repeated.size > 0) {
    problems.push(
      warning(
        `순서가 ${[...repeated].join(", ")}인 질문이 여러 개예요. 서로 다른 숫자로 적어 주세요`
      )
    );
  }
  return problems;
}

/** 신청서에 나오는 질문을 돌려주고, 신청서에서 빠지거나 잘못 적은 질문은 몇 번째인지와 함께 알린다. */
export function inspectFieldRows(rows: NotionPage[]): {
  fields: ActivityFieldSpec[];
  problems: ActivityProblem[];
} {
  const fields: ActivityFieldSpec[] = [];
  const problems: ActivityProblem[] = [];

  rows.forEach((row, index) => {
    const label = title("라벨", row).trim();
    if (isBlankRow(row)) {
      problems.push(warning(`${index + 1}번 질문이 비어 있어요. 쓰지 않으면 지워 주세요`));
      return;
    }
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
    if (readActivityField(row)) fields.push(field);

    const isChoice = isChoiceField(field);
    if (isChoice && !field.options?.length) {
      problems.push(error(`${name}의 옵션을 쉼표로 나눠 적어 주세요`));
    }
    if (isChoice && field.options?.length === 1) {
      problems.push(warning(`${name}의 옵션이 하나뿐이에요. 여러 개라면 쉼표로 나눠 적어 주세요`));
    }
    if (!isChoice && field.options?.length) {
      problems.push(
        warning(`${name}에 적은 옵션은 보이지 않아요. 고르는 질문이면 타입을 바꿔 주세요`)
      );
    }
    if (isChoice && field.options && new Set(field.options).size !== field.options.length) {
      problems.push(error(`${name}에 같은 옵션이 두 번 있어요`));
    }
    if (field.kind !== "long_text") {
      if (field.minLength || field.maxLength) {
        problems.push(
          warning(`${name}에 적은 글자수는 쓰이지 않아요. 제한하려면 타입을 긴 글로 바꿔 주세요`)
        );
      }
      return;
    }
    if (field.minLength && field.maxLength && field.minLength > field.maxLength) {
      problems.push(error(`${name}의 최소글자수가 최대글자수보다 커요`));
    }
    if (Math.max(field.minLength ?? 0, field.maxLength ?? 0) > NOTION_RICH_TEXT_LIMIT) {
      problems.push(error(`${name}의 글자수는 ${NOTION_RICH_TEXT_LIMIT}자까지만 정할 수 있어요`));
    }
  });

  return {
    fields,
    problems: [...problems, ...findRepeatedLabels(rows), ...findOrderProblems(rows)],
  };
}
