import { Fragment } from "react";
import { getLocalISODate, isValidDayInMonth, toISODateFromParts } from "@/lib/date";

type HabitGridProps = {
  year: number;
  completedDates: Set<string>;
  pendingDates: Set<string>;
  onToggleDate: (dateISO: string) => void;
};

const MONTH_LABELS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

export function HabitGrid({ year, completedDates, pendingDates, onToggleDate }: HabitGridProps) {
  const todayISO = getLocalISODate();

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="min-w-[620px]">
        <div className="grid grid-cols-[30px_repeat(12,minmax(0,1fr))] gap-1">
          <div />
          {MONTH_LABELS.map((label, month) => (
            <div key={`${label}-${month}`} className="text-center text-xs font-semibold text-slate-600">
              {label}
            </div>
          ))}

          {Array.from({ length: 31 }, (_, index) => {
            const day = index + 1;

            return (
              <Fragment key={`row-${day}`}>
                <div className="flex h-7 items-center justify-center text-[10px] font-medium text-slate-500">
                  {day}
                </div>

                {Array.from({ length: 12 }, (_, monthIndex) => {
                  const valid = isValidDayInMonth(year, monthIndex, day);
                  const iso = toISODateFromParts(year, monthIndex, day);
                  const future = valid && iso > todayISO;
                  const completed = valid && completedDates.has(iso);
                  const pending = pendingDates.has(iso);
                  const interactive = valid && !future && !pending;

                  let classes =
                    "h-7 rounded-md border transition-all duration-150 ease-out focus:outline-none focus:ring-2 focus:ring-blue-300";

                  if (!valid) {
                    classes += " cursor-not-allowed border-slate-300 bg-slate-300/60";
                  } else if (future) {
                    classes += " cursor-not-allowed border-slate-200 bg-slate-100 opacity-70";
                  } else if (completed) {
                    classes += " border-emerald-600 bg-emerald-500 hover:bg-emerald-500/90 active:scale-95";
                  } else {
                    classes += " border-slate-300 bg-white hover:bg-slate-100 active:scale-95";
                  }

                  if (pending) {
                    classes += " opacity-70";
                  }

                  return (
                    <button
                      key={`${monthIndex}-${day}`}
                      type="button"
                      disabled={!interactive}
                      onClick={() => onToggleDate(iso)}
                      className={classes}
                      aria-label={`Toggle ${iso}`}
                    />
                  );
                })}
              </Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}
