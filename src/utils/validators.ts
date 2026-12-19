export const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
export const isPositiveInteger = (value: string) => /^\d+$/.test(value);

/** Capitalise the first letter of every word, keeping the rest as typed.
 *  "test abc" -> "Test Abc", "ACME trading" -> "ACME Trading". */
export const toTitleCase = (value: string): string =>
  value
    .trim()
    .replace(/\s+/g, " ")
    .replace(/(^|[\s\-/(])(\p{L})/gu, (_m, sep: string, ch: string) => sep + ch.toUpperCase());

/** Split "First Last" into parts. Extra words after the first go into lastName. */
export const splitName = (fullName: string) => {
  const parts = fullName.trim().split(/\s+/);
  return { firstName: parts[0] ?? "", lastName: parts.slice(1).join(" ") };
};

export type PasswordStrength = { score: 0 | 1 | 2 | 3 | 4; label: string; color: "danger" | "warning" | "info" | "success" };

/** 0–4 score from length and character variety. */
export const passwordStrength = (pw: string): PasswordStrength => {
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  const s = Math.min(score, 4) as 0 | 1 | 2 | 3 | 4;
  const map: PasswordStrength[] = [
    { score: 0, label: "Too short", color: "danger" },
    { score: 1, label: "Weak", color: "danger" },
    { score: 2, label: "Fair", color: "warning" },
    { score: 3, label: "Good", color: "info" },
    { score: 4, label: "Strong", color: "success" },
  ];
  return map[s];
};
