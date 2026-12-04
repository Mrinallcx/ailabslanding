"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { deleteAccount } from "@/app/actions/account";

type DeleteAccountDialogProps = {
  email: string;
};

export function DeleteAccountDialog({ email }: DeleteAccountDialogProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [confirmText, setConfirmText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [portalReady, setPortalReady] = useState(false);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  function openDialog() {
    setConfirmText("");
    setError(null);
    dialogRef.current?.showModal();
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  useEffect(() => {
    if (!portalReady) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onCancel = (event: Event) => {
      event.preventDefault();
      closeDialog();
    };
    dialog.addEventListener("cancel", onCancel);
    return () => dialog.removeEventListener("cancel", onCancel);
  }, [portalReady]);

  function onConfirm() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await deleteAccount(confirmText);
        if (!result.ok) {
          setError(result.message ?? "Could not delete account.");
          return;
        }
        closeDialog();
        router.push("/");
        router.refresh();
      } catch {
        closeDialog();
        router.push("/");
        router.refresh();
      }
    });
  }

  return (
    <>
      <button
        type="button"
        className="cta cta-secondary cta-secondary--ghost cta-secondary--danger"
        onClick={openDialog}
      >
        Delete account
      </button>

      {portalReady
        ? createPortal(
            <dialog ref={dialogRef} className="account-dialog plank-cta-root">
              <form
                method="dialog"
                className="account-dialog__panel"
                onSubmit={(event) => event.preventDefault()}
              >
                <h3>Delete account permanently?</h3>
                <p className="account-dialog__lead">
                  This will remove <strong>{email}</strong> from LCX AI Labs.
                  You will be signed out immediately and will not be able to
                  sign in or create a new account with this email for{" "}
                  <strong>12 months</strong>.
                </p>
                <ul className="account-dialog__list">
                  <li>All profile and security settings will be erased.</li>
                  <li>This action cannot be undone.</li>
                </ul>
                <div className="auth-field">
                  <label htmlFor="delete-confirm">
                    Type <strong>DELETE</strong> to confirm
                  </label>
                  <input
                    id="delete-confirm"
                    name="confirm"
                    type="text"
                    autoComplete="off"
                    placeholder="DELETE"
                    value={confirmText}
                    onChange={(e) => setConfirmText(e.target.value)}
                  />
                </div>
                {error ? (
                  <p className="auth-alert auth-alert--error" role="alert">
                    {error}
                  </p>
                ) : null}
                <div className="account-dialog__actions">
                  <button
                    type="button"
                    className="cta cta-secondary"
                    disabled={pending}
                    onClick={closeDialog}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="cta cta-primary cta-primary--danger"
                    disabled={pending || confirmText.trim() !== "DELETE"}
                    onClick={onConfirm}
                  >
                    {pending ? "Deleting…" : "Delete my account"}
                  </button>
                </div>
              </form>
            </dialog>,
            document.body,
          )
        : null}
    </>
  );
}