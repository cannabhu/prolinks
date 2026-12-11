const HONORIFIC = /^(arc|engr|dr|prof|mr|mrs|ms)\.?$/i;

/** Two-letter monogram: first letter of the first and last words, after any leading honorific. */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0];
  if (first && HONORIFIC.test(first)) words.shift();
  const head = words[0];
  const last = words.at(-1);
  if (!head || !last) return "";
  if (words.length === 1) return head.charAt(0).toUpperCase();
  return (head.charAt(0) + last.charAt(0)).toUpperCase();
}
