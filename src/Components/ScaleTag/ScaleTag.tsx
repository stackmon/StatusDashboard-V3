import "./ScaleTag.css";
import type { ReactNode } from "react";
import { cn } from "../ScaleShared/cn";

export type TagColor = "standard" | "yellow" | "orange" | "red" | "cyan";
export type TagSize = "small" | "large";

interface ITag {
  color?: TagColor;
  size?: TagSize;
  /** Strong tags use the filled style the dashboard relies on. */
  strong?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Port of `scale-tag` (telekom/scale, MPL-2.0).
 *
 * The web component had two layers: the custom element itself, which the
 * stylesheet's `:host` block styles, and the inner `.tag` element inside its
 * shadow root. Both layers matter — `:host` sets the token values and
 * `display: flex`, the inner element lays the chip out — so the port keeps
 * them separate instead of collapsing them onto one element.
 *
 * @author Aloento
 * @since 1.9.0
 * @version 1.1.0
 */
export function ScaleTag({ color = "standard", size = "small", strong, className, children }: ITag) {
  return (
    <span className={cn("scale-tag", className)}>
      <span
        className={cn(
          "tag",
          `tag--color-${color}`,
          `tag--size-${size}`,
          strong && "tag--type-strong"
        )}
      >
        {children}
      </span>
    </span>
  );
}
