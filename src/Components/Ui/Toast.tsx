import type { ReactNode } from "react";
import { Toaster as SonnerToaster, toast } from "sonner";
import { ScaleIcon, type ScaleIconName } from "~/Components/Scale";
import { cn } from "./cn";

export type ToastIntent = "success" | "info" | "warning" | "error";

interface IntentStyle {
  icon: ScaleIconName;
  tone: string;
  rule: string;
}

const Intents: Record<ToastIntent, IntentStyle> = {
  success: {
    icon: "action-success",
    tone: "text-[var(--scl-color-text-success)]",
    rule: "bg-[var(--scl-color-text-success)]",
  },
  info: {
    icon: "alert-information",
    tone: "text-[var(--scl-color-text-info)]",
    rule: "bg-[var(--scl-color-text-info)]",
  },
  warning: {
    icon: "alert-warning",
    tone: "text-[var(--telekom-color-functional-warning-standard)]",
    rule: "bg-[var(--telekom-color-functional-warning-standard)]",
  },
  error: {
    icon: "alert-error",
    tone: "text-[var(--scl-color-text-error)]",
    rule: "bg-[var(--scl-color-text-error)]",
  },
};

interface IToastCard {
  id: string | number;
  intent: ToastIntent;
  title: string;
  body?: ReactNode;
  action?: ReactNode;
}

/**
 * One notification card. sonner owns the queue, the stacking, the
 * hover-to-pause and the live region; this component owns only the look.
 *
 * @author Aloento
 * @since 1.8.0
 * @version 1.1.0
 */
function ToastCard({ id, intent, title, body, action }: IToastCard) {
  const { icon, tone, rule } = Intents[intent];

  return (
    <div
      className={cn(
        "pointer-events-auto flex w-[min(26rem,calc(100vw-2rem))] overflow-hidden",
        "rounded-lg border border-[var(--scl-color-background-light)] bg-[var(--scl-color-background-standard)]",
        "shadow-lg"
      )}
    >
      <span className={cn("w-1 shrink-0", rule)} aria-hidden />

      <div className="flex flex-1 items-start gap-3 p-4">
        <ScaleIcon name={icon} size={20} decorative className={cn("mt-0.5 shrink-0", tone)} />

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium leading-5 text-[var(--scl-color-text-standard)]">{title}</p>
          {body ? <p className="mt-1 text-sm leading-5 text-[var(--scl-color-text-additional)]">{body}</p> : null}
          {action ? <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">{action}</div> : null}
        </div>

        <button
          type="button"
          onClick={() => toast.dismiss(id)}
          aria-label="Dismiss notification"
          className={cn(
            "-m-1 shrink-0 rounded p-1 text-[var(--scl-color-text-additional)] transition-colors",
            "hover:bg-[var(--scl-color-background-light)] hover:text-[var(--scl-color-text-standard)]",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--scl-color-text-link)]"
          )}
        >
          <ScaleIcon name="action-close" size={16} decorative color="currentColor" />
        </button>
      </div>
    </div>
  );
}

export interface ShowToastOptions {
  title: string;
  intent: ToastIntent;
  body?: ReactNode;
  action?: ReactNode;
  /** Auto-dismiss timeout in ms. A negative value keeps the toast until it is dismissed. */
  duration?: number;
}

/**
 * Pushes one notification onto the sonner queue.
 *
 * @returns The sonner toast id, so a caller can dismiss it early.
 *
 * @author Aloento
 * @since 1.8.0
 * @version 1.0.0
 */
export function showToast({ title, intent, body, action, duration = 5000 }: ShowToastOptions) {
  return toast.custom(
    (id) => <ToastCard id={id} intent={intent} title={title} body={body} action={action} />,
    { duration: duration < 0 ? Infinity : duration }
  );
}

/**
 * The single toast mount point. sonner already marks the stack as a live
 * region and never steals focus, which is what the accessibility baseline in
 * the migration plan asks for.
 *
 * @author Aloento
 * @since 1.8.0
 * @version 1.0.0
 */
export function Toaster() {
  /*
   * unstyled turns sonner's own card off for every toast, so callers must go
   * through showToast above (or useAppToast) — a bare sonner toast(...) would
   * render with no surface at all.
   */
  return (
    <SonnerToaster
      position="bottom-right"
      containerAriaLabel="Notifications"
      offset={24}
      gap={12}
      visibleToasts={4}
      closeButton={false}
      toastOptions={{ unstyled: true }}
    />
  );
}
