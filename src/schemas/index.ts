import * as z from "zod";

// bcrypt ignores everything past 72 bytes
const MAX_PASSWORD_BYTES = 72;

export const LoginSchema = z.object({
  email: z.string().trim().toLowerCase().email({message: "Email is required."}),
  password: z.string().min(1, { message: "Password is required" }),
});


export const RegisterSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).email({ message: "Invalid email address" }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6  characters long" })
    .refine((value) => new TextEncoder().encode(value).length <= MAX_PASSWORD_BYTES, {
      message: "Password is too long",
    }),
  name: z.string().trim().min(1, { message: "Name is required" }).max(100),
});
