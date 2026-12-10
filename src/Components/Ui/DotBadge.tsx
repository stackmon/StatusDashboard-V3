import { cn } from "./cn";

interface IDotBadge {
  className?: string;
  /** Screen-reader text; omit it when the dot only repeats a nearby label. */
  label?: string;
}

/**
 * The small accent dot that marks a service with a planned maintenance. It
 * replaces the Fluent counter badge: same signal, drawn with ODS tokens and
 * without pulling in a component library for one 10px circle.
 *
 * @author Aloento
 * @since 1.8.0
 * @version 1.0.0
 */
export function DotBadge({ className, label }: IDotBadge) {
  return (
    <span
      className={cn(
        "block size-2.5 shrink-0 rounded-full bg-ods-accent",
        "ring-2 ring-ods-background",
        className
      )}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
