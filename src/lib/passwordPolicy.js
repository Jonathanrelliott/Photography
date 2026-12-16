export const PASSWORD_RULES =
  "At least 8 characters, with an uppercase letter, a number, and a special character.";
export function validatePassword(e) {
  let t = String(e || "");
  return t.length < 8
    ? "Password must be at least 8 characters."
    : /[A-Z]/.test(t)
      ? /[0-9]/.test(t)
        ? /[^A-Za-z0-9]/.test(t)
          ? null
          : "Password must include at least one special character."
        : "Password must include at least one number."
      : "Password must include at least one uppercase letter.";
}
