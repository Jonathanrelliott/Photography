const MIN_LENGTH = 8;

/** Shown next to every password field so the rule is visible before submit. */
export const PASSWORD_REQUIREMENTS_TEXT =
  'At least 8 characters, with an uppercase letter, a number, and a special character.';

/**
 * Returns an error message if `password` fails the site-wide policy, or null
 * if it passes. Shared by every client form and server endpoint that sets or
 * changes a password, so the rule only needs to change in one place.
 */
export function passwordPolicyError(password) {
  const value = String(password || '');
  if (value.length < MIN_LENGTH) return `Password must be at least ${MIN_LENGTH} characters.`;
  if (!/[A-Z]/.test(value)) return 'Password must include at least one uppercase letter.';
  if (!/[0-9]/.test(value)) return 'Password must include at least one number.';
  if (!/[^A-Za-z0-9]/.test(value)) return 'Password must include at least one special character.';
  return null;
}
