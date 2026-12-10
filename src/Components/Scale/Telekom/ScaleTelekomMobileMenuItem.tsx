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

import "./ScaleTelekomMobileMenuItem.css";
import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  useContext,
  useState,
  type HTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { cn } from "../shared/cn";
import { ScaleIcon } from "../icons";
import {
  ScaleTelekomMobileDepthContext,
  useScaleTelekomMobileMenu,
} from "./context";

export interface ScaleTelekomMobileMenuItemProps
  extends HTMLAttributes<HTMLDivElement> {
  /** Shows the nested level; uncontrolled when omitted. */
  open?: boolean;
  /** Marks the entry as the current page. */
  active?: boolean;
  /** Nesting level, derived from the surrounding menu when omitted. */
  level?: string | number;
  currentLevel?: string | number;
  /** Set when the nested entries come from a wrapper the item cannot inspect. */
  hasChildren?: boolean;
  onScaleSetMenuItemActive?: () => void;
  onScaleSetMenuItemOpen?: () => void;
  onCloseNavFlyout?: () => void;
  children?: ReactNode;
}

function isMenuItem(node: ReactNode): boolean {
  if (!isValidElement(node)) return false;
  return (
    node.type === ScaleTelekomMobileMenuItem ||
    (node.props as { slot?: unknown }).slot === "children"
  );
}

/**
 * Port of `scale-telekom-mobile-menu-item` (telekom/scale, MPL-2.0).
 *
 * Upstream styled its internal parts through `:host::part(...)` selectors,
 * which a browser drops inside the shadow tree; the port applies the declared
 * intent — per-level indentation, bold roots, one open branch at a time.
 */
/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export const ScaleTelekomMobileMenuItem = forwardRef<
  HTMLDivElement,
  ScaleTelekomMobileMenuItemProps
>(function ScaleTelekomMobileMenuItem(
  {
    open: openProp,
    active = false,
    level: levelProp,
    currentLevel: currentLevelProp,
    hasChildren: hasChildrenProp,
    onScaleSetMenuItemActive,
    onScaleSetMenuItemOpen,
    onCloseNavFlyout,
    className,
    children,
    ...rest
  },
  ref
) {
  const menu = useScaleTelekomMobileMenu();
  const depth = useContext(ScaleTelekomMobileDepthContext);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [uncontrolledActive, setUncontrolledActive] = useState(false);
  const [id] = useState(() => `scale-mobile-item-${Math.random().toString(36).slice(2, 10)}`);

  const level = Number(levelProp ?? depth);
  const open = openProp ?? (menu ? menu.openIds.includes(id) : uncontrolledOpen);
  const isActive =
    active ||
    (menu ? menu.activeId === id : uncontrolledActive);
  const currentLevel = Number(currentLevelProp ?? menu?.currentLevel ?? 0);

  const nodes = Children.toArray(children);
  const childItems = nodes.filter(isMenuItem);
  const headerNodes = nodes.filter((node) => !isMenuItem(node));
  const hasChildren = hasChildrenProp ?? childItems.length > 0;
  const hidden = !open && level !== currentLevel;

  const closeFlyout = () => {
    if (onCloseNavFlyout) onCloseNavFlyout();
    else menu?.closeFlyout();
  };

  const decorate = (node: ReactNode) => {
    if (!isValidElement(node)) return node;
    const tag = node.type;
    if (tag !== "a" && tag !== "button") return node;
    const element = node as ReactElement<Record<string, unknown>>;
    return cloneElement(element, {
      "aria-current": element.props["aria-current"] ?? (isActive ? "true" : undefined),
      "aria-expanded":
        hasChildren || element.props["aria-expanded"] !== undefined
          ? open
          : undefined,
    });
  };

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
    const target = event.target as HTMLElement;
    const anchor = target.closest("a");
    const href = anchor?.getAttribute("href") ?? "";
    // Same rule as upstream: a javascript:void link is not a navigation link.
    const hasLink = !href.includes("javascript:void(0)");
    const navigates = hasLink && (!hasChildren || open);

    if (navigates) {
      onScaleSetMenuItemActive?.();
      if (menu) menu.activate(id);
      else setUncontrolledActive(true);
      closeFlyout();
      return;
    }

    event.preventDefault();
    onScaleSetMenuItemOpen?.();
    if (menu) menu.openItem(id);
    else setUncontrolledOpen(true);
  };

  return (
    <div
      ref={ref}
      className={cn("scale-port", "scale-telekom-mobile-menu-item", className)}
      {...rest}
    >
      <nav
        data-part="base"
        data-level={level}
        data-current-level={currentLevel}
        data-open={open ? "" : undefined}
        data-active={isActive ? "" : undefined}
        data-hidden={hidden ? "" : undefined}
        onClick={handleClick}
      >
        <div
          data-part="header"
          data-hidden={open && hasChildren ? "" : undefined}
        >
          {headerNodes.map(decorate)}
          <div data-part="icon-right-container">
            {hasChildren && !open && (
              <ScaleIcon
                name="navigation-right"
                size={20}
                decorative
                color={
                  isActive
                    ? "var(--telekom-color-primary-standard)"
                    : "var(--telekom-color-text-and-icon-standard)"
                }
              />
            )}
          </div>
        </div>
        {childItems.length > 0 && (
          <ScaleTelekomMobileDepthContext.Provider value={level + 1}>
            {childItems}
          </ScaleTelekomMobileDepthContext.Provider>
        )}
      </nav>
    </div>
  );
});
