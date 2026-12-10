import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ODSClose } from "@telekom-ods/react-icons";
import type { ReactNode } from "react";
import { cn } from "./cn";
import { IconButton } from "./IconButton";

interface IUiDialog {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Pass the button that opens the dialog so Radix can return focus to it. */
  trigger?: ReactNode;
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  size?: "small" | "large";
  /** While a submit is in flight, ignore Escape, backdrop and close button. */
  blockClose?: boolean;
}

/**
 * A centred modal on Radix Dialog. Radix owns the focus trap, Escape, scroll
 * lock and focus return; this file owns the ODS surface and the header/footer
 * rhythm the event flows expect.
 *
 * @author Aloento
 * @since 1.8.0
 * @version 1.0.0
 */
export function Dialog({ open, onOpenChange, trigger, title, children, actions, size = "large", blockClose }: IUiDialog) {
  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (!next && blockClose) return;
        onOpenChange(next);
      }}
    >
      {trigger ? <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger> : null}

      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          className={cn(
            "fixed inset-0 z-40 bg-ods-overlay",
            "data-[state=open]:animate-ods-fade-in data-[state=closed]:animate-ods-fade-out"
          )}
        />

        <DialogPrimitive.Content
          className={cn(
            "fixed left-1/2 top-1/2 z-50 flex max-h-[92dvh] w-[calc(100vw-1.5rem)] -translate-x-1/2 -translate-y-1/2",
            "flex-col overflow-hidden rounded-ods-md border border-ods-border bg-ods-background shadow-2xl",
            "data-[state=open]:animate-ods-pop-in data-[state=closed]:animate-ods-pop-out",
            size === "large" ? "max-w-5xl" : "max-w-xl"
          )}
        >
          <header className="flex items-start justify-between gap-4 border-b border-ods-border px-6 py-4">
            <DialogPrimitive.Title className="text-xl font-medium text-ods-text">{title}</DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">{title}</DialogPrimitive.Description>

            <IconButton
              aria-label="Close dialog"
              disabled={blockClose}
              onClick={() => onOpenChange(false)}
            >
              <ODSClose className="size-5" aria-hidden />
            </IconButton>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>

          {actions ? (
            <footer className="flex flex-wrap justify-end gap-3 border-t border-ods-border px-6 py-4">
              {actions}
            </footer>
          ) : null}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
