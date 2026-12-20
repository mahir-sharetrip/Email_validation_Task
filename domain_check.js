// Pure logic only: no Express, no file reading and no environment variables.

// One part of a domain between dots: letters, digits and inner hyphens, 1-63 long.
const DOMAIN_LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const MAX_DOMAIN_LENGTH = 253;

// Turn the allowlist text (one entry per line) into a clean array of rules.
export const parseAllowlist = (text) =>
  text
    .split(/\r?\n/)
    .map((entry) => entry.trim().toLowerCase()) // Ignore spaces and letter case.
    .filter(Boolean); // Ignore blank lines.

// Return the lowercase domain of an email, or null if there is no valid domain.
// It does not look at the allowlist.
export const getDomain = (email) => {
  if (typeof email !== "string") return null;

  const address = email.trim();
  const at = address.lastIndexOf("@"); // The last @ separates the name from the domain.
  if (at < 1) return null; // No @, or nothing before it.

  const domain = address.slice(at + 1).toLowerCase();
  if (domain.length > MAX_DOMAIN_LENGTH) return null;

  // Every label must be valid. This rejects "gmail.com.", ".edu.bd", "a..edu.bd"
  // and Unicode lookalikes such as a Cyrillic "о".
  const labels = domain.split(".");
  if (labels.length < 2 || !labels.every((label) => DOMAIN_LABEL.test(label))) return null;

  return domain;
};

// Can this email address be used to sign up?
export const isEmailAllowed = (email, allowlist) => {
  const domain = getDomain(email);
  if (!domain) return false;

  return allowlist.some((rule) =>
    rule.startsWith("*.")
      ? domain.endsWith(rule.slice(1)) // "*.edu.bd" -> ".edu.bd": the dot blocks fakeedu.bd and edu.bd.
      : domain === rule
  );
};
