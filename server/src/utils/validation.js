export const CATEGORIES = ["Movement", "Strength", "Mobility", "Mindfulness", "Hydration", "Sleep routine", "Other"];
export const COLORS = ["cobalt", "peach", "charcoal", "teal", "violet", "amber"];
export const ICONS = ["run", "lift", "stretch", "breathe", "water", "moon", "star", "bolt"];

export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
    this.status = 400;
  }
}

function cleanString(value, field, { min = 1, max = 80 } = {}) {
  if (typeof value !== "string" || value.trim().length < min || value.trim().length > max) {
    throw new ValidationError(`${field} must be ${min}-${max} characters.`);
  }
  return value.trim();
}

function oneOf(value, allowed, field, fallback) {
  const v = value ?? fallback;
  if (!allowed.includes(v)) throw new ValidationError(`${field} must be one of: ${allowed.join(", ")}.`);
  return v;
}

export function validateHabitInput(input = {}, { partial = false } = {}) {
  const out = {};
  if (!partial || input.name !== undefined) out.name = cleanString(input.name, "name", { min: 2, max: 60 });
  if (!partial || input.category !== undefined) out.category = oneOf(input.category, CATEGORIES, "category", "Movement");
  if (!partial || input.color !== undefined) out.color = oneOf(input.color, COLORS, "color", "cobalt");
  if (!partial || input.icon !== undefined) out.icon = oneOf(input.icon, ICONS, "icon", "bolt");
  if (!partial || input.targetPerWeek !== undefined) {
    const target = Number(input.targetPerWeek ?? 3);
    if (!Number.isInteger(target) || target < 1 || target > 7) {
      throw new ValidationError("targetPerWeek must be a whole number between 1 and 7.");
    }
    out.targetPerWeek = target;
  }
  return out;
}

export function validateGoalInput(input = {}, { partial = false } = {}) {
  const out = {};
  if (!partial || input.title !== undefined) out.title = cleanString(input.title, "title", { min: 2, max: 80 });
  if (!partial || input.targetCount !== undefined) {
    const target = Number(input.targetCount ?? 10);
    if (!Number.isInteger(target) || target < 1 || target > 1000) {
      throw new ValidationError("targetCount must be a whole number between 1 and 1000.");
    }
    out.targetCount = target;
  }
  if (input.habitId !== undefined) out.habitId = input.habitId ? String(input.habitId) : null;
  if (input.currentCount !== undefined) {
    const current = Number(input.currentCount);
    if (!Number.isInteger(current) || current < 0 || current > 1000) {
      throw new ValidationError("currentCount must be a whole number between 0 and 1000.");
    }
    out.currentCount = current;
  }
  return out;
}
