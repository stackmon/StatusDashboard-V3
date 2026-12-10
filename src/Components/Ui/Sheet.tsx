import * as Dialog from "@radix-ui/react-dialog";
import type { ReactNode } from "react";
import { cn } from "./cn";

interface ISheet {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /**
   * The element that opens the drawer. Passing it through Radix's Dialog.Trigger
   * is what gives the button aria-haspopup/aria-expanded and returns focus to it
   * when the drawer closes.
   */
  trigger?: ReactNode;
  /** Accessible name of the drawer. */
  title: string;
  /** What the drawer contains; defaults to "<title> panel". */
  description?: string;
  children: ReactNode;
  className?: string;
}

/**
 * A right-hand drawer for the mobile navigation. Radix Dialog brings the focus
 * trap, Esc handling, scroll lock and the returned focus; the panel is styled
 * with ODS tokens and never duplicates `role="dialog"` by hand.
 *
 * @author Aloento
 * @since 1.8.0
 * @version 1.0.0
 */
export function Sheet({ open, onOpenChange, trigger, title, description, children, className }: ISheet) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger ? <Dialog.Trigger asChild>{trigger}</Dialog.Trigger> : null}

      <Dialog.Portal>
        <Dialog.Overlay
          className={cn(
            "fixed inset-0 z-40 bg-ods-overlay",
            "data-[state=open]:animate-ods-fade-in data-[state=closed]:animate-ods-fade-out"
          )}
        />

        <Dialog.Content
          className={cn(
            "fixed inset-y-0 right-0 z-50 flex w-[min(20rem,85vw)] flex-col bg-ods-surface shadow-2xl",
            "data-[state=open]:animate-ods-slide-in data-[state=closed]:animate-ods-slide-out",
            className
          )}
        >
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          <Dialog.Description className="sr-only">
            {description ?? `${title} panel`}
          </Dialog.Description>

          <div className="flex flex-1 flex-col overflow-y-auto">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
