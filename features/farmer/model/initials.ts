/** "Balwant Singh" -> "BS", for the round badge beside the farmer's name. */
export function initials(name?: string | null): string {
  if (!name) return '?';
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}
