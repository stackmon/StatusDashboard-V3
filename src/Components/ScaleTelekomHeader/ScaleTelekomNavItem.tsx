import "./ScaleTelekomNavItem.css";
import type { ReactNode } from "react";
import { cn } from "../ScaleShared/cn";

interface IScaleTelekomNavItem {
  href: string;
  active?: boolean;
  external?: boolean;
  children: ReactNode;
  className?: string;
}

/**
 * Navigation entry for ScaleTelekomHeader. The stylesheet targets the
 * `scale-telekom-nav-item` class on the web component host, so the port renders
 * a wrapper with that class around the anchor, as the original slot did.
 *
 * @author Aloento
 * @since 2.1.0
 * @version 1.1.0
 */
export function ScaleTelekomNavItem({ href, active, external, children, className }: IScaleTelekomNavItem) {
  return (
    <div className={cn("scale-telekom-nav-item", active && "active", className)}>
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noreferrer" : undefined}
        aria-current={active ? "page" : undefined}
        className="nav-link"
      >
        {children}
      </a>
    </div>
  );
}
