"use server";

import { auth, signOut } from "@/auth";
import { blockDeletedEmail } from "@/lib/auth/deleted-emails";
import { deleteAccountById, findAccountById } from "@/lib/auth/users";

export type DeleteAccountState = {
  ok: boolean;
  message?: string;
};

export async function deleteAccount(
  confirmText: string,
): Promise<DeleteAccountState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, message: "Sign in to delete your account." };
  }

  if (confirmText.trim() !== "DELETE") {
    return {
      ok: false,
      message: 'Type DELETE (all caps) in the box to confirm.',
    };
  }

  const account = await findAccountById(session.user.id);
  if (!account) {
    return { ok: false, message: "Account not found." };
  }

  await blockDeletedEmail(account.email);
  await deleteAccountById(account.id);

  await signOut({ redirectTo: "/" });
  return { ok: true };
}