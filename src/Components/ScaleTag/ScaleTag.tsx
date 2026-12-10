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
 * Port of `scale-tag` (telekom/scale, MPL-2.0). Same class names, same look.
 *
 * @author Aloento
 * @since 1.9.0
 * @version 1.0.0
 */
export function ScaleTag({ color = "standard", size = "small", strong, className, children }: ITag) {
  return (
    <span
      className={cn(
        "scale-tag",
        "tag",
        `tag--color-${color}`,
        `tag--size-${size}`,
        strong && "tag--type-strong",
        className
      )}
    >
      {children}
    </span>
  );
}
