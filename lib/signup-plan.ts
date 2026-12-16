import { createClient } from "@/lib/supabase/client";

export type SignupPlan = { id: number; name: string; price: number; duration: number };

// Confirmation normally creates the row in Postgres. Also support earlier
// signups with no plan and retries after the original response was lost.
export async function saveSignupPlan(expectedUserId: string, planId: number) {
  const client = createClient();
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user?.email_confirmed_at || user.id !== expectedUserId) {
    throw new Error("Verified member session required");
  }
  const read = async () => {
    const { data, error } = await client.from("memberships")
      .select("plan_id, status").eq("user_id", user.id)
      .order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (error) throw error;
    return data;
  };
  let membership = await read();
  if (!membership) {
    const { data, error } = await client.from("memberships")
      .insert({ user_id: user.id, plan_id: planId, status: "PENDING" })
      .select("plan_id, status").single();
    if (error && error.code !== "23505") throw error;
    membership = data ?? await read();
  }
  if (membership?.plan_id !== planId || membership.status !== "PENDING") {
    throw new Error("The selected pending plan could not be confirmed");
  }
}
