const bar = "animate-pulse rounded-md bg-gray-200 motion-reduce:animate-none";

/** ActivityCard와 같은 자리를 차지하는 로딩 화면. 데이터가 와도 목록이 밀리지 않는다. */
export function ActivityListSkeleton() {
  return (
    <div role="status" aria-label="활동을 불러오는 중이에요" className="divide-y divide-gray-200">
      {["first", "second", "third"].map((key) => (
        <div key={key} className="flex gap-4 py-6 md:gap-6 lg:gap-8 lg:py-8">
          <div className={`aspect-4/5 w-24 shrink-0 md:w-30 lg:w-40 ${bar}`} />
          <div className="flex min-w-0 flex-1 flex-col justify-center gap-3">
            <div className={`h-4 w-40 max-w-full ${bar}`} />
            <div className={`h-7 w-72 max-w-full ${bar}`} />
            <div className={`h-4 w-56 max-w-full ${bar}`} />
          </div>
        </div>
      ))}
    </div>
  );
}
