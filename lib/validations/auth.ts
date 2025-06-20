// No changes from the previous version.
// This file defines loginSchema and registerSchema using Zod.
// For brevity, it's not repeated here but assume it's the same as v57.
import { z } from "zod"

export const loginSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(1, { message: "Password is required." }),
  redirectTo: z.string().optional(),
})

export const registerSchema = z
  .object({
    email: z.string().email({ message: "Invalid email address." }),
    password: z.string().min(8, { message: "Password must be at least 8 characters long." }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"], // Path of the error
  })
