import { notFound, redirect } from "next/navigation";
import { HabitDetailClient } from "@/components/habit-detail-client";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type HabitDetailPageProps = {
  params: {
    id: string;
  };
};

export default async function HabitDetailPage({ params }: HabitDetailPageProps) {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: habit, error } = await supabase
    .from("habits")
    .select("id,name")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single();

  if (error || !habit) {
    notFound();
  }

  return <HabitDetailClient habitId={habit.id} habitName={habit.name} userId={user.id} />;
}
