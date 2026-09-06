import React from "react";

export default function Home() {
  return (
    <div className="flex flex-1">
      <div className="flex h-full w-full flex-1 flex-col gap-2 rounded-tl-2xl border border-slate-200 bg-slate-50 p-2 md:p-10 dark:border-slate-700 dark:bg-slate-900">
        <div className="flex gap-2">
          {[...new Array(4)].map((_, idx) => (
            <div
              key={"first-array" + idx}
              className="h-20 w-full animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800"
            ></div>
          ))}
        </div>
        <div className="flex flex-1 gap-2">
          {[...new Array(2)].map((_, idx) => (
            <div
              key={"second-array" + idx}
              className="h-full w-full animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800"
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
}
