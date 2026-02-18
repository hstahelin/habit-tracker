import Link from "next/link";

export default function HabitNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-100 px-4 text-center">
      <p className="text-base font-semibold text-slate-900">Habit not found</p>
      <Link href="/app" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
        Back to Dashboard
      </Link>
    </div>
  );
}
