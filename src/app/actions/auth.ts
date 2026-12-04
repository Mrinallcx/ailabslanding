"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { signIn } from "@/auth";
import {
  formatBlockUntil,
  getActiveEmailBlock,
} from "@/lib/auth/deleted-emails";
import { createPasswordAccount, findAccountByEmail } from "@/lib/auth/users";

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name."),
    email: z.string().email("Enter a valid email."),
    password: z
      .string()
      .min(12, "Password must be at least 12 characters."),
    confirm: z.string(),
    terms: z.union([z.literal("on"), z.undefined()]),
  })
  .refine((data) => data.password === data.confirm, {
    message: "Passwords do not match.",
    path: ["confirm"],
  })
  .refine((data) => data.terms === "on", {
    message: "Accept the terms to continue.",
    path: ["terms"],
  });

export type RegisterState = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function registerUser(
  _prev: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirm: String(formData.get("confirm") ?? ""),
    terms: formData.get("terms") === "on" ? ("on" as const) : undefined,
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Fix the highlighted fields and try again.",
    };
  }

  const block = await getActiveEmailBlock(parsed.data.email);
  if (block) {
    return {
      ok: false,
      message: `This email was deleted and cannot be used until ${formatBlockUntil(block.blocked_until)}.`,
    };
  }

  const existing = await findAccountByEmail(parsed.data.email);
  if (existing) {
    return {
      ok: false,
      message: "An account with this email already exists. Sign in instead.",
    };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  await createPasswordAccount({
    email: parsed.data.email,
    displayName: parsed.data.name,
    passwordHash,
  });

  await signIn("credentials", {
    email: parsed.data.email,
    password: parsed.data.password,
    redirectTo: "/account",
  });

  return { ok: true };
}