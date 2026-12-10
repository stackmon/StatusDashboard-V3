import { cn } from "~/Components/Scale/shared/cn";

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
