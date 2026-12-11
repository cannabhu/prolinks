/** The placeholder for values only the owner can supply (see progress-tracker.md → Human Inputs Needed). */
export const TODO = "TODO";

/** True for `"TODO"` or `["TODO"]`. Use it to hide unfilled content in production. */
export function isTodo(value: unknown): boolean {
  if (value === TODO) return true;
  return Array.isArray(value) && value.length === 1 && value[0] === TODO;
}
