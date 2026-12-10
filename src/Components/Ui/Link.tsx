import { cn } from "./cn";

/**
 * An anchor that looks like an ODS link. Radix-free because a link needs no
 * behaviour beyond what the platform already gives us.
 *
 * @author Aloento
 * @since 1.8.0
 * @version 1.0.0
 */
export function Link({ className, ...rest }: React.ComponentPropsWithoutRef<"a">) {
  return (
    <a
      className={cn(
        "rounded-ods-sm text-ods-link underline-offset-2",
        "hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-accent",
        className
      )}
      {...rest}
    />
  );
}

/**
 * A button that reads as an ODS link. Used for inline actions such as
 * "Login Again" inside a toast, where navigation is triggered in code.
 *
 * @author Aloento
 * @since 1.8.0
 * @version 1.0.0
 */
export function LinkButton({ className, type = "button", ...rest }: React.ComponentPropsWithoutRef<"button">) {
  return (
    <button
      type={type}
      className={cn(
        "cursor-pointer rounded-ods-sm bg-transparent p-0 text-left font-medium text-ods-link underline-offset-2",
        "hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-accent",
        className
      )}
      {...rest}
    />
  );
}
