import { localRepository } from "./localStore.js";

// API-ready data layer. The UI talks to a repository interface; at startup we
// probe the FitFlow API and fall back to local persistence when it is
// unreachable, so the same build works as a full-stack app or a static demo.
// Same-origin /api in production (single-service Vercel deploy);
// local dev talks to the Express server on port 4100.
const API_URL = (
  import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "" : "http://localhost:4100")
).replace(/\/$/, "");

async function request(path, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch(`${API_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      ...options,
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error || `Request failed (${res.status}).`);
    return body;
  } finally {
    clearTimeout(timeout);
  }
}

export const remoteRepository = {
  mode: "api",
  async listHabits() { return (await request("/api/habits")).habits; },
  async createHabit(input) { return (await request("/api/habits", { method: "POST", body: JSON.stringify(input) })).habit; },
  async updateHabit(id, patch) { return (await request(`/api/habits/${id}`, { method: "PATCH", body: JSON.stringify(patch) })).habit; },
  async deleteHabit(id) { await request(`/api/habits/${id}`, { method: "DELETE" }); },
  async toggleCheckin(id, date) { return (await request(`/api/habits/${id}/checkins`, { method: "POST", body: JSON.stringify({ date }) })).habit; },
  async listGoals() { return (await request("/api/goals")).goals; },
  async createGoal(input) { return (await request("/api/goals", { method: "POST", body: JSON.stringify(input) })).goal; },
  async updateGoal(id, patch) { return (await request(`/api/goals/${id}`, { method: "PATCH", body: JSON.stringify(patch) })).goal; },
  async adjustGoalProgress(id, delta) { return (await request(`/api/goals/${id}/progress`, { method: "POST", body: JSON.stringify({ delta }) })).goal; },
  async deleteGoal(id) { await request(`/api/goals/${id}`, { method: "DELETE" }); },
};

/** Pick the remote repository when the API answers, otherwise local fallback. */
export async function resolveRepository() {
  try {
    await request("/api/health");
    return remoteRepository;
  } catch {
    return localRepository;
  }
}
