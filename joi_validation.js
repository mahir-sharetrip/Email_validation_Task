import Joi from "joi";

// This file only checks the shape of the request body: are email and password
// present, and are they well formed? Whether the email's domain is allowed is
// decided by the next middleware, emailDomainGuard in email_validaiton.js.

const MAX_EMAIL_LENGTH = 254;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

// Local part, then the last @, then some text for the domain.
// The local part is either plain (john.doe+tag) or quoted ("john@doe"), and only
// a quoted one may contain @. Joi's own email() rule rejects the quoted form.
const EMAIL_PATTERN =
  /^(?:[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*|"(?:[^"\\\r\n]|\\[\x20-\x7E])*")@[^\s@]+$/;

const signupSchema = Joi.object({
  email: Joi.string()
    .trim() // Spaces around the address are removed, not rejected.
    .max(MAX_EMAIL_LENGTH)
    .pattern(EMAIL_PATTERN)
    .required()
    .messages({
      "any.required": "Email is required.",
      "string.base": "Email must be text.",
      "string.empty": "Email is required.",
      "string.max": `Email must be at most ${MAX_EMAIL_LENGTH} characters.`,
      "string.pattern.base": "Enter a valid email address, for example name@gmail.com."
    }),

  // Not trimmed: spaces can be a deliberate part of a password.
  password: Joi.string()
    .min(MIN_PASSWORD_LENGTH)
    .max(MAX_PASSWORD_LENGTH)
    .required()
    .messages({
      "any.required": "Password is required.",
      "string.base": "Password must be text.",
      "string.empty": "Password is required.",
      "string.min": `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
      "string.max": `Password must be at most ${MAX_PASSWORD_LENGTH} characters.`
    })
})
  .required()
  .messages({
    "any.required": "Send a JSON body with email and password.",
    "object.base": "Send a JSON body with email and password.",
    "object.unknown": "Only email and password are accepted."
  });

// Express middleware.
export const validateSignup = (req, res, next) => {
  const { error, value } = signupSchema.validate(req.body);

  if (error) {
    return res.status(400).json({
      code: "INVALID_REQUEST",
      message: error.details[0].message
    });
  }

  req.body = value; // Pass on the cleaned body (email is trimmed).
  return next();
};
