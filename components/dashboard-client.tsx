"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AppHeader } from "@/components/app-header";
import { HabitRow } from "@/components/habit-row";
import { NewHabitModal } from "@/components/new-habit-modal";
import { clampPercent, getCurrentYearLocal, getDaysElapsedInCurrentYearLocal } from "@/lib/date";
import { createClient } from "@/lib/supabase/browser";
import type { Habit, HabitCompletion } from "@/lib/types";

type DashboardClientProps = {
  userId: string;
};

export function DashboardClient({ userId }: DashboardClientProps) {
  const supabase = useMemo(() => createClient(), []);

  const [habits, setHabits] = useState<Habit[]>([]);
  const [completionCounts, setCompletionCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [savingHabit, setSavingHabit] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);

    const year = getCurrentYearLocal();
    const start = `${year}-01-01`;
    const end = `${year}-12-31`;

    const [{ data: habitsData, error: habitsError }, { data: completionsData, error: completionsError }] =
      await Promise.all([
        supabase
          .from("habits")
          .select("id,user_id,name,created_at")
          .eq("user_id", userId)
          .order("created_at", { ascending: true }),
        supabase
          .from("habit_completions")
          .select("habit_id,completed_date")
          .eq("user_id", userId)
          .gte("completed_date", start)
          .lte("completed_date", end)
      ]);

    if (habitsError || completionsError) {
      setError(habitsError?.message ?? completionsError?.message ?? "Failed to load data");
      setLoading(false);
      return;
    }

    const counts: Record<string, number> = {};
    ((completionsData ?? []) as HabitCompletion[]).forEach((completion) => {
      counts[completion.habit_id] = (counts[completion.habit_id] ?? 0) + 1;
    });

    setHabits((habitsData as Habit[]) ?? []);
    setCompletionCounts(counts);
    setLoading(false);
  }, [supabase, userId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    const channel = supabase
      .channel(`habit-changes-${userId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "habits", filter: `user_id=eq.${userId}` },
        () => {
          void loadData();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "habit_completions",
          filter: `user_id=eq.${userId}`
        },
        () => {
          void loadData();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [loadData, supabase, userId]);

  const saveHabit = async (name: string) => {
    setSavingHabit(true);
    setSaveError(null);

    const { data, error: insertError } = await supabase
      .from("habits")
      .insert({ user_id: userId, name })
      .select("id,user_id,name,created_at")
      .single();

    if (insertError || !data) {
      setSaveError(insertError?.message ?? "Could not save habit");
      setSavingHabit(false);
      return;
    }

    setHabits((prev) => [...prev, data as Habit]);
    setCompletionCounts((prev) => ({ ...prev, [data.id]: 0 }));
    setSavingHabit(false);
    setModalOpen(false);
  };

  const daysElapsed = getDaysElapsedInCurrentYearLocal();

  return (
    <main className="min-h-screen pb-24">
      <AppHeader title="Habit Tracker" />

      <section className="mx-auto w-full max-w-3xl px-4 py-4">
        {loading ? <p className="text-sm text-slate-600">Loading habits...</p> : null}

        {error ? (
          <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>
        ) : null}

        {!loading && !error && habits.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600">
            No habits yet. Tap New Habit to create your first one.
          </div>
        ) : null}

        {!loading && !error && habits.length > 0 ? (
          <div className="space-y-3">
            {habits.map((habit) => {
              const completed = completionCounts[habit.id] ?? 0;
              const percentage = clampPercent((completed / daysElapsed) * 100);

              return (
                <HabitRow
                  key={habit.id}
                  habitId={habit.id}
                  habitName={habit.name}
                  percentage={percentage}
                />
              );
            })}
          </div>
        ) : null}
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 p-4 backdrop-blur">
        <div className="mx-auto max-w-3xl">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="mx-auto flex w-full items-center justify-center gap-3 rounded-2xl bg-blue-600 px-5 py-3 text-white transition hover:bg-blue-700"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-2xl font-medium leading-none text-blue-600">
              +
            </span>
            <span className="text-base font-semibold">New Habit</span>
          </button>
        </div>
      </div>

      <NewHabitModal
        open={modalOpen}
        saving={savingHabit}
        serverError={saveError}
        onClose={() => setModalOpen(false)}
        onSave={saveHabit}
      />
    </main>
  );
}
