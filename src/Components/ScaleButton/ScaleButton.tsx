import "./ScaleButton.css";
import type { ReactNode } from "react";
import { cn } from "../ScaleShared/cn";

type Variant = "primary" | "secondary" | "secondary-white" | "ghost";
type Size = "small" | "large";

interface IButton {
  variant?: Variant;
  size?: Size;
  /** When set, the button renders as an anchor. */
  href?: string;
  disabled?: boolean;
  iconOnly?: boolean;
  className?: string;
  children?: ReactNode;
}

const classes = (variant: Variant, size: Size, iconOnly?: boolean, disabled?: boolean) =>
  cn(
    "scale-button",
    "button",
    `button--variant-${variant}`,
    `button--size-${size}`,
    iconOnly && "button--icon-only",
    !iconOnly && "button--icon-before",
    disabled && "button--disabled"
  );

/**
 * Port of `scale-button` (telekom/scale, MPL-2.0). Same class names, same look.
 *
 * @author Aloento
 * @since 1.9.0
 * @version 1.0.0
 */
export function Button({ variant = "primary", size = "large", href, disabled, iconOnly, className, children }: IButton) {
  if (href) {
    return (
      <a
        href={disabled ? undefined : href}
        aria-disabled={disabled ? "true" : undefined}
        className={cn(classes(variant, size, iconOnly, disabled), className)}
      >
        {children}
      </a>
    );
  }

  return (
    <button type="button" disabled={disabled} className={cn(classes(variant, size, iconOnly, disabled), className)}>
      {children}
    </button>
  );
}
