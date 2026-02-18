"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { HabitGrid } from "@/components/habit-grid";
import { getCurrentYearLocal } from "@/lib/date";
import { createClient } from "@/lib/supabase/browser";

type HabitDetailClientProps = {
  habitId: string;
  habitName: string;
  userId: string;
};

export function HabitDetailClient({ habitId, habitName, userId }: HabitDetailClientProps) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const year = getCurrentYearLocal();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [completedDates, setCompletedDates] = useState<Set<string>>(new Set());
  const [pendingDates, setPendingDates] = useState<Set<string>>(new Set());

  const loadCompletions = useCallback(async () => {
    setLoading(true);
    setError(null);

    const start = `${year}-01-01`;
    const end = `${year}-12-31`;

    const { data, error: queryError } = await supabase
      .from("habit_completions")
      .select("completed_date")
      .eq("user_id", userId)
      .eq("habit_id", habitId)
      .gte("completed_date", start)
      .lte("completed_date", end);

    if (queryError) {
      setError(queryError.message);
      setLoading(false);
      return;
    }

    setCompletedDates(new Set((data ?? []).map((row) => row.completed_date)));
    setLoading(false);
  }, [habitId, supabase, userId, year]);

  useEffect(() => {
    void loadCompletions();
  }, [loadCompletions]);

  const toggleCompletion = async (dateISO: string) => {
    if (pendingDates.has(dateISO)) return;

    const wasCompleted = completedDates.has(dateISO);
    setPendingDates((prev) => new Set(prev).add(dateISO));

    setCompletedDates((prev) => {
      const next = new Set(prev);
      if (wasCompleted) {
        next.delete(dateISO);
      } else {
        next.add(dateISO);
      }
      return next;
    });

    let toggleError: string | null = null;

    if (wasCompleted) {
      const { error: deleteError } = await supabase
        .from("habit_completions")
        .delete()
        .eq("user_id", userId)
        .eq("habit_id", habitId)
        .eq("completed_date", dateISO);

      if (deleteError) {
        toggleError = deleteError.message;
      }
    } else {
      const { error: insertError } = await supabase.from("habit_completions").insert({
        user_id: userId,
        habit_id: habitId,
        completed_date: dateISO
      });

      if (insertError) {
        toggleError = insertError.message;
      }
    }

    if (toggleError) {
      setError(toggleError);
      setCompletedDates((prev) => {
        const next = new Set(prev);
        if (wasCompleted) {
          next.add(dateISO);
        } else {
          next.delete(dateISO);
        }
        return next;
      });
    } else {
      setError(null);
      router.refresh();
    }

    setPendingDates((prev) => {
      const next = new Set(prev);
      next.delete(dateISO);
      return next;
    });
  };

  return (
    <main className="min-h-screen pb-6">
      <AppHeader title={habitName} leftHref="/app" leftIcon="back" />

      <section className="mx-auto w-full max-w-3xl px-4 pt-4">
        {loading ? (
          <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">Loading habit...</p>
        ) : (
          <HabitGrid
            year={year}
            completedDates={completedDates}
            pendingDates={pendingDates}
            onToggleDate={toggleCompletion}
          />
        )}

        {error ? (
          <p className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>
        ) : null}
      </section>
    </main>
  );
}
