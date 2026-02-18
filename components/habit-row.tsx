import Link from "next/link";
import { ProgressBar } from "@/components/progress-bar";

type HabitRowProps = {
  habitId: string;
  habitName: string;
  percentage: number;
};

export function HabitRow({ habitId, habitName, percentage }: HabitRowProps) {
  return (
    <Link
      href={`/app/habits/${habitId}`}
      className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition hover:border-slate-300"
    >
      <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-900">{habitName}</span>
      <div className="w-40 max-w-[55%]">
        <ProgressBar percentage={percentage} />
      </div>
    </Link>
  );
}
