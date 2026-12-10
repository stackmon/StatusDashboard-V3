import { Notice, type NoticeMode } from "~/Components/Ui/Notice";

interface INotification {
  heading: string;
  variant?: "informational" | "warning" | "success" | "error";
}

/**
 * The status message at the top of Home, on the shared ODS notice surface.
 *
 * @author Aloento
 * @since 1.6.0
 * @version 0.4.0
 */
export function Notification({ heading, variant = "informational" }: INotification) {
  const mode: NoticeMode = variant === "informational" ? "informative" : variant;

  return <Notice mode={mode}>{heading}</Notice>;
}
