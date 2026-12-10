import {
  ODSCheckmark,
  ODSClose,
  ODSError,
  ODSInformation,
  ODSWarning,
} from "@telekom-ods/react-icons";
import type { ReactNode } from "react";
import { Toaster as SonnerToaster, toast } from "sonner";
import { cn } from "./cn";

export type ToastIntent = "success" | "info" | "warning" | "error";

interface IntentStyle {
  icon: typeof ODSCheckmark;
  tone: string;
  rule: string;
}

const Intents: Record<ToastIntent, IntentStyle> = {
  success: { icon: ODSCheckmark, tone: "text-ods-success", rule: "bg-ods-success" },
  info: { icon: ODSInformation, tone: "text-ods-info", rule: "bg-ods-info" },
  warning: { icon: ODSWarning, tone: "text-ods-warning", rule: "bg-ods-warning" },
  error: { icon: ODSError, tone: "text-ods-error", rule: "bg-ods-error" },
};

interface IToastCard {
  id: string | number;
  intent: ToastIntent;
  title: string;
  body?: ReactNode;
  action?: ReactNode;
}

/**
 * One ODS-styled notification card. sonner owns the queue, the stacking, the
 * hover-to-pause and the live region; this component owns only the look.
 *
 * @author Aloento
 * @since 1.8.0
 * @version 1.0.0
 */
function ToastCard({ id, intent, title, body, action }: IToastCard) {
  const { icon: Icon, tone, rule } = Intents[intent];

  return (
    <div
      className={cn(
        "pointer-events-auto flex w-[min(26rem,calc(100vw-2rem))] overflow-hidden",
        "rounded-ods-md border border-ods-stroke bg-ods-surface",
        "shadow-[0_12px_32px_-12px_rgba(15,23,42,0.28)]"
      )}
    >
      <span className={cn("w-1 shrink-0", rule)} aria-hidden />

      <div className="flex flex-1 items-start gap-3 p-4">
        <Icon className={cn("mt-0.5 size-5 shrink-0", tone)} aria-hidden />

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium leading-5 text-ods-text">{title}</p>
          {body ? <p className="mt-1 text-sm leading-5 text-ods-text-recessive">{body}</p> : null}
          {action ? <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">{action}</div> : null}
        </div>

        <button
          type="button"
          onClick={() => toast.dismiss(id)}
          aria-label="Dismiss notification"
          className={cn(
            "-m-1 shrink-0 rounded-ods-sm p-1 text-ods-text-recessive transition-colors",
            "hover:bg-ods-surface-subtle hover:text-ods-text",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-accent"
          )}
        >
          <ODSClose className="size-4" aria-hidden />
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
