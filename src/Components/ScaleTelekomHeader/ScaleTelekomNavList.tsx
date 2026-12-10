import "./ScaleTelekomNavList.css";
import type { ReactNode } from "react";
import { cn } from "../ScaleShared/cn";

/**
 * Container for ScaleTelekomNavItem entries; matches the `scale-telekom-nav-list`
 * host class the header stylesheet uses for grid placement.
 *
 * @author Aloento
 * @since 2.1.0
 * @version 1.0.0
 */
export function ScaleTelekomNavList({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("scale-telekom-nav-list", className)}>{children}</div>;
}
