// The same rules the server enforces, so people see them while they type.
export const PASSWORD_RULES = [
  { label: "8 characters or more", ok: (p) => p.length >= 8 },
  { label: "a lowercase letter", ok: (p) => /[a-z]/.test(p) },
  { label: "an uppercase letter", ok: (p) => /[A-Z]/.test(p) },
  { label: "a number", ok: (p) => /\d/.test(p) },
  { label: "a symbol: @ $ ! % * ? &", ok: (p) => /[@$!%*?&]/.test(p) },
];

// null when the password is fine, otherwise the first thing to fix
export const passwordProblem = (password) => {
  const missing = PASSWORD_RULES.find((rule) => !rule.ok(password));
  return missing ? `Your password still needs ${missing.label}` : null;
};
