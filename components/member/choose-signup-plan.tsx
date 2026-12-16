"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveSignupPlan, type SignupPlan } from "@/lib/signup-plan";

export function ChooseSignupPlan({ plans, memberId }: { plans: SignupPlan[]; memberId: string }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const router = useRouter();
  return (
    <form className="mb-6 rounded-2xl border border-gold/40 p-5" onSubmit={async (event) => {
      event.preventDefault();
      const id = Number(new FormData(event.currentTarget).get("plan"));
      if (saving || !plans.some((plan) => plan.id === id)) return;
      setSaving(true);
      setError(false);
      try {
        await saveSignupPlan(memberId, id);
        router.refresh();
      } catch {
        setError(true);
        setSaving(false);
      }
    }}>
      <label className="font-semibold" htmlFor="signup-plan">Finish choosing your membership</label>
      <p className="mb-4 text-sm text-text-secondary">Your email is verified. Save a plan for activation after payment.</p>
      <div className="flex flex-wrap gap-3">
        <select name="plan" id="signup-plan" required defaultValue="" disabled={saving}
          className="rounded-lg border border-border-subtle bg-surface p-3 text-sm">
          <option value="" disabled>Select a plan</option>
          {plans.map((plan) => <option key={plan.id} value={plan.id}>
            {plan.name} · ₱{Number(plan.price).toLocaleString("en-PH")}
          </option>)}
        </select>
        <button className="rounded-lg bg-gold px-4 py-3 text-sm font-semibold text-black" disabled={saving}>
          {saving ? "Saving…" : "Save plan"}
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-red-400">Couldn’t confirm the plan. Refresh to check your membership or try again.</p>}
    </form>
  );
}
