import { cn } from "~/Components/Scale/shared/cn";

/**
 * A button that reads as a link. Used for inline actions such as
 * "Login Again" inside a toast, where navigation is triggered in code.
 *
 * @author Aloento
 * @since 1.8.0
 * @version 1.1.0
 */
export function LinkButton({ className, type = "button", ...rest }: React.ComponentPropsWithoutRef<"button">) {
  return (
    <button
      type={type}
      className={cn(
        "cursor-pointer bg-transparent p-0 text-left font-medium text-[var(--scl-color-text-link)] underline-offset-2",
        "hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--scl-color-text-link)]",
        className
      )}
      {...rest}
    />
  );
}
