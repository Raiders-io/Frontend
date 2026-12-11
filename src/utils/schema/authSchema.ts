import { z } from "zod"

/**
 * Validation rules shared by every auth-related form (signup, change email,
 * change password). Each form still builds its own object schema, because the
 * cross-field rules differ (confirmation, "different from current", ...).
 */

export const PASSWORD_MIN_LENGTH = 8

export const emailSchema = z
  .email("This email address looks invalid (e.g. name@example.com).")
  .trim()
  .min(1, "Enter your email address.")
  .max(254, "Email address is too long.")
  .toLowerCase()

export const passwordSchema = z
  .string()
  .min(
    PASSWORD_MIN_LENGTH,
    `Your password must be at least ${PASSWORD_MIN_LENGTH} characters long.`,
  )
  .max(32, "Password is too long.")
