export type PlanId = "free" | "pro" | "team";

export interface PlanLimit {
  projects: number | "unlimited";
  seats: number | "unlimited";
}

export const planLimits: Record<PlanId, PlanLimit> = {
  free: { projects: 3, seats: 1 },
  pro: { projects: 20, seats: 5 },
  team: { projects: "unlimited", seats: "unlimited" },
};

export function canUse(limit: number | "unlimited", current: number): boolean {
  return limit === "unlimited" || current < limit;
}

export function normalizePlan(value: unknown): PlanId {
  return value === "pro" || value === "team" || value === "free" ? value : "free";
}
