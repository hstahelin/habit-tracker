type ProgressBarProps = {
  percentage: number;
};

function getBarColor(percentage: number) {
  if (percentage >= 70) return "bg-emerald-500";
  if (percentage >= 40) return "bg-amber-400";
  return "bg-red-500";
}

export function ProgressBar({ percentage }: ProgressBarProps) {
  return (
    <div className="relative h-7 w-full overflow-hidden rounded-full border border-slate-300 bg-slate-100">
      <div
        className={`h-full ${getBarColor(percentage)} transition-[width] duration-300 ease-out`}
        style={{ width: `${percentage}%` }}
      />
      <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs font-semibold text-slate-800">
        {percentage}%
      </span>
    </div>
  );
}
