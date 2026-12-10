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

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  useMemo,
  type ReactElement,
  type ReactNode,
} from "react";
import { cn } from "../shared/cn";
import {
  ScaleMenuFlyoutContext,
  type ScaleMenuFlyoutPlacement,
} from "./context";

export interface ScaleMenuFlyoutProps
  extends Omit<
    React.ComponentPropsWithoutRef<typeof DropdownMenu.Root>,
    "children"
  > {
  /** The trigger content. Rendered inside a button owned by the component. */
  trigger?: ReactNode;
  /**
   * Render the supplied trigger element itself, instead of the built-in
   * button. The element must forward refs.
   */
  triggerAsChild?: boolean;
  /** Extra classes for the trigger button. */
  triggerClassName?: string;
  /** Controls the menu panel. */
  children?: ReactNode;
  className?: string;
  /** Alias kept for the upstream class attribute. */
  class?: string;
  /** Where the panel appears, space permitting. */
  placement?: ScaleMenuFlyoutPlacement;
  /** Upstream alias for placement. */
  direction?: ScaleMenuFlyoutPlacement;
  /** Close the panel after an item is selected. */
  closeOnSelect?: boolean;
  /** Kept for API parity; Radix always sets aria-haspopup="menu". */
  triggerHasPopup?: boolean;
  /** Kept for API parity with the web component. */
  styles?: string;
}

function takeTrigger(children: ReactNode): {
  fromSlot: ReactElement | null;
  content: ReactNode;
} {
  const content: ReactNode[] = [];
  let fromSlot: ReactElement | null = null;

  Children.forEach(children, (child) => {
    if (!isValidElement(child)) {
      content.push(child);
      return;
    }

    const slot = (child.props as { slot?: string }).slot;
    if (slot === "trigger" && fromSlot == null) {
      const props = {
        ...(child.props as Record<string, unknown>),
        slot: undefined,
      };
      fromSlot = cloneElement(child, props);
      return;
    }

    content.push(child);
  });

  return { fromSlot, content };
}

/**
 * Port of scale-menu-flyout (telekom/scale, MPL-2.0).
 *
 * Radix owns opening/closing, outside clicks, Escape, roving focus and the
 * collision-aware placement. The upstream trigger slot and its menu list keep
 * their own host layer so the DOM still mirrors the web component.
 */
export const ScaleMenuFlyout = forwardRef<
  HTMLSpanElement,
  ScaleMenuFlyoutProps
>(function ScaleMenuFlyout(
  {
    trigger,
    triggerAsChild,
    triggerClassName,
    children,
    className,
    class: classProp,
    placement,
    direction,
    closeOnSelect = true,
    triggerHasPopup,
    styles,
    ...rootProps
  },
  ref
) {
  void triggerHasPopup;
  void styles;

  const slot = takeTrigger(children);
  const triggerNode = trigger ?? slot.fromSlot;
  const triggerElement =
    isValidElement(triggerNode) && (triggerAsChild || slot.fromSlot != null)
      ? triggerNode
      : null;
  const resolvedPlacement = placement ?? direction ?? "bottom-right";

  const contextValue = useMemo(
    () => ({ placement: resolvedPlacement, closeOnSelect }),
    [resolvedPlacement, closeOnSelect]
  );

  const triggerButtonClass = cn(
    "scale-menu-flyout__trigger",
    "inline-flex items-center rounded-[var(--telekom-radius-small)] border-0 bg-transparent p-0",
    "cursor-pointer font-[inherit] text-[inherit] leading-[inherit] outline-none",
    "focus-visible:[outline:2px_solid_var(--telekom-color-functional-focus-standard)]",
    "focus-visible:outline-offset-2",
    triggerClassName
  );

  return (
    <DropdownMenu.Root {...rootProps}>
      <span
        ref={ref}
        className={cn(
          "scale-port",
          "scale-menu-flyout",
          "relative inline-flex align-middle",
          className,
          classProp
        )}
      >
        {triggerElement ? (
          <DropdownMenu.Trigger asChild>
            {triggerElement}
          </DropdownMenu.Trigger>
        ) : (
          <DropdownMenu.Trigger asChild>
            <button
              type="button"
              className={triggerButtonClass}
              aria-label={triggerNode == null ? "Menu" : undefined}
            >
              {triggerNode}
            </button>
          </DropdownMenu.Trigger>
        )}

        <ScaleMenuFlyoutContext.Provider value={contextValue}>
          {slot.content}
        </ScaleMenuFlyoutContext.Provider>
      </span>
    </DropdownMenu.Root>
  );
});
