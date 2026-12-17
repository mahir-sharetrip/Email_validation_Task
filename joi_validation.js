
import Joi from "joi";
import fs from "fs";

// Read allowed domains from the text file.
const allowlist = fs.readFileSync("./allowList.txt", "utf8")
  .split(/\r?\n/)
  .map((entry) => entry.trim().toLowerCase())
  .filter(Boolean);

// Separate normal and wildcard domains.
const normal_allowlist = allowlist.filter(
  (rule) => !rule.startsWith("*.")
);

// Remove *. from wildcard domains.
const special_allowlist = allowlist
  .filter((rule) => rule.startsWith("*."))
  .map((rule) => rule.slice(2));


// Extract domain from email.
const getDomain = (email) => {
  if (typeof email !== "string") return null;

  const parts = email.trim().toLowerCase().split("@");

  if (parts.length !== 2) return null;

  return parts[1];
};


// Check whether the email domain is allowed.
const isAllowedDomain = (email) => {
  const domain = getDomain(email);

  if (!domain) return false;

  // Check exact domain.
  if (normal_allowlist.includes(domain)) {
    return true;
  }

  // Check wildcard domain.
  return special_allowlist.some((rule) => {
    return domain.endsWith("." + rule);
  });
};


// Joi signup validation schema.

const signupSchema = Joi.object({
  email: Joi.string()
    .trim()
    .required()
    .custom((value, helpers) => {

      // Check whether @ is present.
      if (value.includes("@")) {

        // Normal email validation.
        const parts = value.split("@");

        if (parts.length !== 2 || !parts[0] || !parts[1]) {
          return helpers.message("Please enter a valid email address.");
        }

        // Check allowed email domain.
        if (!isAllowedDomain(value)) {
          return helpers.message("This email domain is not allowed.");
        }

        return value;
      }

      // Special domain validation without @.
      const domain = value.toLowerCase();

      const isSpecialDomain = special_allowlist.some((rule) => {
        return domain.endsWith("." + rule);
      });

      if (isSpecialDomain) {
        return value;
      }

      return helpers.message("Invalid email or domain.");
    }, "Email validation")
}).required();

// Express middleware.
export const validateSignup = (req, res, next) => {
  try {
    const { error, value } = signupSchema.validate(req.body, {
      abortEarly: false
    });

    if (error) {
      return res.status(400).json({
        code: "INVALID_REQUEST",
        message: error.details[0].message
      });
    }

    req.body = value;

    return next();

  } catch (error) {
    console.error("Validation error:", error);

    return res.status(500).json({
      code: "INTERNAL_SERVER_ERROR",
      message: "Something went wrong."
    });
  }
};
