/**
 * @license
 * Scale https://github.com/telekom/scale
 *
 * Copyright (c) 2021 Egor Kirpichev and contributors, Deutsche Telekom AG
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import "./ScaleTelekomNavItem.css";
import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  type HTMLAttributes,
  type MouseEventHandler,
  type ReactElement,
  type ReactNode,
} from "react";
import { cn } from "../shared/cn";
import { useScaleTelekomNavList, type ScaleTelekomNavVariant } from "./context";

export interface ScaleTelekomNavItemProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "role" | "onClick"> {
  /** Marks the entry as the current page. */
  active?: boolean;
  /** Alias of `active`. */
  selected?: boolean;
  /** When set, the item renders its own anchor around `children`. */
  href?: string;
  target?: string;
  rel?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  /** Inherited from the surrounding list when omitted. */
  variant?: ScaleTelekomNavVariant;
  /** Hides the entry below the desktop breakpoint (1040px). */
  hideOnMobile?: boolean;
  /** Hides the entry from the desktop breakpoint (1040px) up. */
  hideOnDesktop?: boolean;
  role?: string;
  children?: ReactNode;
}

/**
 * Port of `scale-telekom-nav-item` (telekom/scale, MPL-2.0).
 *
 * The web component set `role`, `aria-current` and the underline state on the
 * slotted anchor after mount; the port renders the anchor itself when `href` is
 * given and otherwise decorates the first `a`/`button` child the same way.
 */
/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export const ScaleTelekomNavItem = forwardRef<
  HTMLDivElement,
  ScaleTelekomNavItemProps
>(function ScaleTelekomNavItem(
  {
    active,
    selected,
    href,
    target,
    rel,
    onClick,
    variant,
    hideOnMobile,
    hideOnDesktop,
    role = "none",
    className,
    children,
    ...rest
  },
  ref
) {
  const list = useScaleTelekomNavList();
  const resolved = variant ?? list?.variant ?? "main-nav";
  const isActive = Boolean(active ?? selected);
  const menuitem = list?.role === "menu";
  const ariaCurrent =
    isActive && (resolved === "main-nav" || resolved === "lang-switcher")
      ? ("true" as const)
      : undefined;

  const decorate = (child: ReactNode) =>
    Children.map(child, (node) => {
      if (!isValidElement(node)) return node;
      const element = node as ReactElement<Record<string, unknown>>;
      const tag = element.type;
      if (tag !== "a" && tag !== "button") return node;
      return cloneElement(element, {
        role: menuitem ? "menuitem" : element.props.role,
        "aria-current": element.props["aria-current"] ?? ariaCurrent,
      });
    });

  return (
    <div
      ref={ref}
      role={role}
      data-variant={resolved}
      data-active={isActive ? "true" : undefined}
      className={cn(
        "scale-port",
        "scale-telekom-nav-item",
        hideOnMobile && "max-[1039px]:hidden",
        hideOnDesktop && "min-[1040px]:hidden [clip-path:inset(-2px_-2px_0_-2px)]",
        className
      )}
      {...rest}
    >
      {href ? (
        <a
          href={href}
          target={target}
          rel={rel}
          onClick={onClick}
          role={menuitem ? "menuitem" : undefined}
          aria-current={ariaCurrent}
        >
          {children}
        </a>
      ) : (
        decorate(children)
      )}
    </div>
  );
});
