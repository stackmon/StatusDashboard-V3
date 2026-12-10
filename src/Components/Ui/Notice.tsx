import { ODSInformation, ODSWarning, ODSCheckmark, ODSError } from "@telekom-ods/react-icons";
import type { ReactNode } from "react";
import { cn } from "./cn";

export type NoticeMode = "informative" | "success" | "warning" | "error";

interface INotice {
  mode?: NoticeMode;
  children: ReactNode;
  className?: string;
}

const Modes: Record<NoticeMode, { icon: typeof ODSInformation; iconTone: string; surface: string }> = {
  informative: { icon: ODSInformation, iconTone: "text-ods-info", surface: "bg-ods-info-subtle" },
  success: { icon: ODSCheckmark, iconTone: "text-ods-success", surface: "bg-ods-success-subtle" },
  warning: { icon: ODSWarning, iconTone: "text-ods-warning", surface: "bg-ods-warning-subtle" },
  error: { icon: ODSError, iconTone: "text-ods-error", surface: "bg-ods-error-subtle" },
};

/**
 * A message block in page flow. ODSNotification's inline variant renders the
 * icon and text but no surface, and its banner variant is the black site-wide
 * strip — neither matches a status hint above a table. This keeps the ODS icons
 * and functional colours and supplies the tinted surface itself.
 *
 * @author Aloento
 * @since 1.8.0
 * @version 1.0.0
 */
export function Notice({ mode = "informative", children, className }: INotice) {
  const { icon: Icon, iconTone, surface } = Modes[mode];

  return (
    <div
      role="status"
      className={cn("flex items-start gap-3 rounded-xl px-4 py-3.5 text-[0.9375rem] leading-6 text-ods-text", surface, className)}
    >
      <Icon className={cn("mt-0.5 size-5 shrink-0", iconTone)} aria-hidden />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
