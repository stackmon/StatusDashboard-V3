import { useRef } from "react";
import { showToast, type ToastIntent } from "~/Components/Ui/Toast";

interface ToastOptions {
  /** Auto-dismiss timeout in ms. -1 = never auto-dismiss. */
  timeout?: number;
  /** Optional action element rendered in the toast footer */
  action?: React.ReactNode;
}

interface ShowOptions extends ToastOptions {
  body?: string;
  fingerprint?: string;
}

const DEDUP_WINDOW_MS = 30_000;

/**
 * Application-level toast helper. The visual layer moved to sonner in the ODS
 * migration; the call signatures stayed the same so call sites did not change.
 *
 * @author Aloento
 * @since 1.5.0
 * @version 2.0.0
 */
export function useAppToast() {
  const lastErrors = useRef<Map<string, number>>(new Map());

  /** Check if this fingerprint was already shown within the dedup window */
  function isDuplicate(fingerprint: string): boolean {
    const lastTime = lastErrors.current.get(fingerprint);
    if (lastTime && Date.now() - lastTime < DEDUP_WINDOW_MS) {
      return true;
    }
    lastErrors.current.set(fingerprint, Date.now());
    // Cleanup old entries periodically
    if (lastErrors.current.size > 20) {
      const cutoff = Date.now() - DEDUP_WINDOW_MS;
      for (const [key, value] of lastErrors.current) {
        if (value < cutoff) lastErrors.current.delete(key);
      }
    }
    return false;
  }

  function show(title: string, intent: ToastIntent, opts?: ShowOptions) {
    if (opts?.fingerprint && isDuplicate(opts.fingerprint)) return;

    return showToast({
      title,
      intent,
      body: opts?.body,
      action: opts?.action,
      duration: opts?.timeout,
    });
  }

  return {
    /** Error toast (8s timeout, supports dedup via fingerprint) */
    showError(title: string, opts?: ShowOptions) {
      return show(title, "error", { ...opts, timeout: opts?.timeout ?? 8000 });
    },
    /** Warning toast (never auto-dismiss by default) */
    showWarning(title: string, opts?: ShowOptions) {
      return show(title, "warning", { ...opts, timeout: opts?.timeout ?? -1 });
    },
    /** Success toast (3s auto-dismiss) */
    showSuccess(title: string, opts?: ShowOptions) {
      return show(title, "success", { ...opts, timeout: opts?.timeout ?? 3000 });
    },
    /** Info toast (5s auto-dismiss) */
    showInfo(title: string, opts?: ShowOptions) {
      return show(title, "info", { ...opts, timeout: opts?.timeout ?? 5000 });
    },
  };
}
