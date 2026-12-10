import { forwardRef } from "react";
import { cn } from "./cn";

/**
 * The square icon button the header uses. 44px hit area, ODS stroke and focus
 * ring, no visual weight of its own.
 *
 * @author Aloento
 * @since 1.8.0
 * @version 1.0.0
 */
export const IconButton = forwardRef<HTMLButtonElement, React.ComponentPropsWithoutRef<"button">>(
  function IconButton({ className, type = "button", ...rest }, ref) {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex size-11 shrink-0 items-center justify-center rounded-ods-sm",
          "text-ods-text transition-colors hover:bg-ods-surface-subtle",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-accent",
          className
        )}
        {...rest}
      />
    );
  }
);
