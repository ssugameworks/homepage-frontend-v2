import { groupByRole, type Roster } from "@/entities/executive";

/** 해마다 한 줄씩, 직책 자리를 맞춰 넘기지 않고도 모든 해를 훑어볼 수 있게 한다. */
export function PastRosters({ rosters }: { rosters: Roster[] }) {
  return (
    <section>
      <h2 className="font-bold text-heading2 text-primary-950 tracking-dense lg:text-heading1">
        역대 임원진
      </h2>
      <ol className="mt-4 divide-y divide-gray-200 lg:mt-8">
        {rosters.map(({ year, executives }) => (
          <li key={year} className="py-6 lg:grid lg:grid-cols-[12rem_1fr] lg:py-7">
            <h3 className="font-bold text-heading3 text-primary-950 leading-none lg:text-heading2">
              {year}
            </h3>
            <dl className="mt-4 grid gap-2 lg:mt-0 lg:grid-cols-[1fr_2fr_1fr] lg:gap-6">
              {groupByRole(executives).map(({ role, members }) => (
                <div key={role} className="flex gap-4 text-body1 lg:gap-3">
                  <dt className="w-14 shrink-0 text-gray-700 lg:w-auto">{role}</dt>
                  <dd className="break-keep font-medium text-primary-950">
                    {members.map(({ name }) => name).join(", ")}
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ol>
    </section>
  );
}
