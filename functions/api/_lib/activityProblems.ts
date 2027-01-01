import {
  ACTIVITY_FIELD_KIND_NAMES,
  type ActivityFieldSpec,
  ActivityFormConfigError,
  type ConditionIssue,
  isChoiceField,
  NOTION_RICH_TEXT_LIMIT,
  readActivityField,
  readActivityFields,
  toActivityFieldSpec,
} from "./activityForm";
import { findClosestText } from "./closestText";
import {
  applyPeriod,
  applyStatus,
  dateOnly,
  dateRange,
  filesUrl,
  formatPeriod,
  isClosedByHand,
  type NotionPage,
  richText,
  select,
  title,
} from "./notion";

/** 노션에서 고칠 칸. 미리보기에서 코드 편집기의 오류처럼 그 칸을 짚어 준다. */
type Spot = {
  column: string;
  /** 지금 적힌 값. 비어 있으면 빈 문자열이다. */
  value: string;
  /** value에서 틀린 부분. 없으면 전체다. */
  mark?: string;
};

export type ActivityProblem = Spot & {
  /** error는 신청을 막거나 잘못 보이게 하는 문제, warning은 그대로 열 수 있지만 한 번 볼 문제다. */
  level: "error" | "warning";
  message: string;
  /** 고칠 노션 페이지. 활동이거나 질문 한 줄이다. */
  pageId: string;
  /** 몇 번째 질문인지. 활동의 칸이면 없다. */
  order?: number;
  title: string;
};

/** 한 페이지에서 찾은 문제를 모은다. */
function collectProblems(page: Pick<ActivityProblem, "pageId" | "order" | "title">) {
  const problems: ActivityProblem[] = [];
  return {
    problems,
    error: (spot: Spot, message: string) =>
      problems.push({ ...page, ...spot, level: "error", message }),
    warning: (spot: Spot, message: string) =>
      problems.push({ ...page, ...spot, level: "warning", message }),
  };
}

export function collectActivityProblems(page: NotionPage) {
  return collectProblems({ pageId: page.id, title: title("활동명", page).trim() });
}

/** 활동 페이지의 칸에서 고칠 곳을 찾는다. */
export function findActivityProblems(page: NotionPage): ActivityProblem[] {
  const { problems, error, warning } = collectActivityProblems(page);
  const slug = richText("slug", page);
  const apply = dateRange("신청기간", page);
  const activity = dateRange("활동기간", page);
  const activityEnd = activity.end ?? activity.start;
  const empty = (column: string) => ({ column, value: "" });
  const applySpot = { column: "신청기간", value: formatPeriod(applyPeriod(page)) };

  if (!title("활동명", page).trim()) error(empty("활동명"), "활동명을 적어 주세요");
  if (slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    error(
      { column: "slug", value: slug },
      "영문 소문자, 숫자, 하이픈만 쓸 수 있어요. 비워 두면 자동으로 정해져요"
    );
  }
  if (!apply.start) {
    error(empty("신청기간"), "비어 있으면 신청하기 버튼이 나오지 않아요");
  } else if (!apply.end) {
    error(
      { column: "신청기간", value: applyPeriod(page).start.replaceAll("-", ".") },
      "종료일을 넣어 주세요. 없으면 하루만 신청할 수 있게 보여요"
    );
  } else {
    if (applyPeriod(page).end.endsWith("T00:00")) {
      warning(
        { ...applySpot, mark: "00:00" },
        "마지막 날 0시에 끝나서 그날은 신청할 수 없어요. 종료 시각을 확인해 주세요"
      );
    }
    if (!isClosedByHand(page) && applyStatus(page) === "closed") {
      warning(applySpot, "이미 지나서 신청을 받지 않아요");
    }
    if (activityEnd && dateOnly(activityEnd) < dateOnly(apply.end)) {
      warning(
        {
          column: "활동기간",
          value: formatPeriod({ start: dateOnly(activity.start), end: dateOnly(activityEnd) }),
        },
        "활동이 신청 마감보다 먼저 끝나요"
      );
    }
  }
  if (!activity.start) warning(empty("활동기간"), "비워 두면 활동 날짜가 보이지 않아요");
  if (!richText("장소", page).trim()) warning(empty("장소"), "비워 두면 장소가 보이지 않아요");
  if (!richText("설명", page).trim()) warning(empty("설명"), "비워 두면 설명이 보이지 않아요");
  if (!filesUrl("포스터", page)) warning(empty("포스터"), "비워 두면 로고 그림이 대신 보여요");

  return problems;
}

/** "이 답일 때만"에 적은 답이 어느 질문의 답인지 알 수 없는 이유와 고치는 방법. */
function explainCondition(
  rows: NotionPage[],
  issue: ConditionIssue
): { mark?: string; message: string } {
  if (issue.reason === "repeated") {
    return {
      message: `앞 질문 여러 개에 있는 답이에요. 지금은 “${issue.parentLabel}” 질문의 답으로 봐요`,
    };
  }
  if (issue.reason === "later") {
    return { message: "뒤에 나오는 질문의 답이에요. 그 질문보다 뒤로 옮겨 주세요" };
  }
  const choices = rows.slice(0, issue.index).flatMap((row) => {
    const field = readActivityField(row);
    return field && isChoiceField(field) ? [field.options ?? []] : [];
  });
  const options = choices.flat();
  const unknown = issue.values.find((value) => !options.includes(value));
  if (unknown !== undefined) {
    const closest = findClosestText(unknown, options);
    return {
      mark: unknown,
      message: closest
        ? `앞 질문에 없는 답이라 이 질문이 나오지 않아요. 혹시 “${closest}”인가요?`
        : "앞 질문에 없는 답이라 이 질문이 나오지 않아요. 옵션과 똑같이 적어 주세요",
    };
  }
  return choices.some((group) => issue.values.every((value) => group.includes(value)))
    ? { message: "이 답이 있는 앞 질문이 신청서에 나오지 않아서 함께 빠졌어요" }
    : { message: "서로 다른 질문의 답은 함께 적을 수 없어서 이 질문이 나오지 않아요" };
}

const numberText = (name: string, row: NotionPage) =>
  String((row.properties[name] as { number?: number | null } | undefined)?.number ?? "");

/** 질문 한 줄에서 고칠 곳을 찾는다. */
function findRowProblems(
  rows: NotionPage[],
  row: NotionPage,
  index: number,
  issue: ConditionIssue | undefined
): ActivityProblem[] {
  const label = title("라벨", row).trim();
  const { problems, error, warning } = collectProblems({
    pageId: row.id,
    order: index + 1,
    title: label,
  });
  const typeName = select("타입", row) ?? "";

  // 표 아래를 눌러 생긴 빈 줄이면 칸마다 알리지 않는다.
  if (!label && !typeName) {
    warning({ column: "라벨", value: "" }, "빈 줄이에요. 쓰지 않으면 지워 주세요");
    return problems;
  }

  const sameLabel = rows.findIndex((other) => title("라벨", other).trim() === label);
  if (!label) {
    error({ column: "라벨", value: "" }, "질문을 적어 주세요");
  } else if (sameLabel < index) {
    warning(
      { column: "라벨", value: label },
      `${sameLabel + 1}번 질문과 같아요. 결과에서 헷갈리지 않게 다르게 적어 주세요`
    );
  }

  const order = numberText("순서", row);
  const sameOrder = rows.findIndex((other) => numberText("순서", other) === order);
  if (!order) {
    warning({ column: "순서", value: "" }, "비워 두면 질문이 엉뚱한 자리에 놓일 수 있어요");
  } else if (sameOrder < index) {
    warning(
      { column: "순서", value: order },
      `${sameOrder + 1}번 질문과 같아요. 서로 다른 숫자로 적어 주세요`
    );
  }

  let field: ActivityFieldSpec;
  try {
    field = toActivityFieldSpec(row);
  } catch (cause) {
    if (!(cause instanceof ActivityFormConfigError)) throw cause;
    error(
      { column: "타입", value: typeName },
      `${Object.keys(ACTIVITY_FIELD_KIND_NAMES).join(", ")} 중에서 골라 주세요`
    );
    return problems;
  }

  const optionSpot = { column: "옵션", value: richText("옵션", row).trim() };
  const options = field.options ?? [];
  if (isChoiceField(field)) {
    const repeated = options.find((option, position) => options.indexOf(option) !== position);
    if (options.length === 0) error(optionSpot, "고를 답을 쉼표로 나눠 적어 주세요");
    if (options.length === 1) {
      warning(optionSpot, "옵션이 하나뿐이에요. 여러 개라면 쉼표로 나눠 적어 주세요");
    }
    if (repeated) error({ ...optionSpot, mark: repeated }, "같은 옵션이 두 번 있어요");
  } else if (options.length > 0) {
    warning(optionSpot, `“${typeName}” 질문에는 보이지 않아요. 고르는 질문이면 타입을 바꿔 주세요`);
  }

  if (issue) {
    const { mark, message } = explainCondition(rows, issue);
    const spot = { column: "이 답일 때만", value: issue.values.join(", "), mark };
    if (issue.reason === "repeated") warning(spot, message);
    else error(spot, message);
  }

  const lengths = [
    { column: "최소글자수", limit: field.minLength },
    { column: "최대글자수", limit: field.maxLength },
  ];
  for (const { column, limit } of lengths) {
    if (!limit) continue;
    const spot = { column, value: String(limit) };
    if (field.kind !== "long_text") {
      warning(spot, "긴 글에만 쓰여요. 제한하려면 타입을 긴 글로 바꿔 주세요");
    } else if (limit > NOTION_RICH_TEXT_LIMIT) {
      error(spot, `${NOTION_RICH_TEXT_LIMIT}자까지만 정할 수 있어요`);
    } else if (column === "최소글자수" && field.maxLength && limit > field.maxLength) {
      error(spot, `최대글자수 ${field.maxLength}자보다 커요`);
    }
  }
  return problems;
}

/** 신청서에 나오는 질문을 돌려주고, 신청서에서 빠지거나 잘못 적은 질문은 어느 칸인지와 함께 알린다. */
export function inspectFieldRows(rows: NotionPage[]): {
  fields: ActivityFieldSpec[];
  problems: ActivityProblem[];
} {
  const { fields, issues } = readActivityFields(rows);
  const problems = rows.flatMap((row, index) =>
    findRowProblems(
      rows,
      row,
      index,
      issues.find((issue) => issue.index === index)
    )
  );
  return { fields, problems };
}
