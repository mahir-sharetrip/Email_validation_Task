import fs from "node:fs";
import { getDomain, isEmailAllowed, parseAllowlist } from "./domain_check.js";

// Read and clean the allowlist once, when the server starts.
// If the file is missing, this throws and the server does not start.
const allowlist = parseAllowlist(fs.readFileSync("./allowList.txt", "utf8"));

// Express middleware. Runs after validateSignup, and before anything that
// creates an account or sends an email.
export const emailDomainGuard = (req, res, next) => {
  try {
    // An empty allowlist means a configuration mistake: block sign-up, don't open it to everyone.
    if (allowlist.length === 0) {
      return res.status(503).json({
        code: "SIGNUP_UNAVAILABLE",
        message: "Sign-up is temporarily unavailable. Please try again later."
      });
    }

    const email = req.body?.email;

    if (!getDomain(email)) {
      return res.status(400).json({
        code: "INVALID_EMAIL_DOMAIN",
        message: "The part after @ in your email address is not valid. Please check the spelling and try again."
      });
    }

    if (!isEmailAllowed(email, allowlist)) {
      return res.status(400).json({
        code: "EMAIL_DOMAIN_NOT_ALLOWED",
        message: "We can't accept this email provider. Please check the spelling, or sign up with another address such as Gmail, Outlook or Yahoo."
      });
    }

    return next();
  } catch (error) {
    console.error("Email domain check error:", error);

    return res.status(500).json({
      code: "INTERNAL_SERVER_ERROR",
      message: "Something went wrong."
    });
  }
};
