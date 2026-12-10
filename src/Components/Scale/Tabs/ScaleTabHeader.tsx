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

import * as Tabs from "@radix-ui/react-tabs";
import {
  forwardRef,
  useContext,
  useId,
  type ComponentPropsWithoutRef,
  type MouseEvent,
} from "react";
import { cn } from "../shared/cn";
import "./tabs.css";
import { ScaleTabListContext } from "./context";

type TabTriggerProps = ComponentPropsWithoutRef<typeof Tabs.Trigger>;

export interface ScaleTabHeaderProps
  extends Omit<TabTriggerProps, "value" | "onSelect"> {
  /** Optional; ScaleTabNav assigns an index value when omitted. */
  value?: string;
  /** Standalone only; inside ScaleTabNav the Tabs root owns the selection. */
  selected?: boolean;
  size?: "small" | "large";
  /** Upstream alias for the small size. */
  small?: boolean;
  onSelect?: (value: string) => void;
  /** Upstream event name. Called with the tab value. */
  onScaleSelect?: (value: string) => void;
  /** Consumed by ScaleTabNav, never forwarded to the DOM. */
  slot?: string;
  /** Alias for className. */
  class?: string;
}

const HEADER_CLASS = cn(
  "scale-port scale-tab-header tab-header",
  "relative inline-flex items-center justify-center",
  "box-border h-12 px-3 py-4",
  "border-0 bg-transparent",
  "rounded-[var(--telekom-radius-small)]",
  "[font:var(--telekom-text-style-ui-bold)]",
  "text-[color:var(--telekom-color-text-and-icon-standard)]",
  "cursor-pointer select-none whitespace-nowrap",
  "outline-none",
  "after:absolute after:inset-x-0 after:bottom-0",
  "after:h-[var(--telekom-line-weight-standard)]",
  "after:bg-[var(--telekom-color-ui-subtle)] after:content-['']",
  "enabled:hover:text-[color:var(--telekom-color-text-and-icon-primary-hovered)]",
  "enabled:hover:after:bg-[color:var(--telekom-color-text-and-icon-primary-hovered)]",
  "enabled:active:text-[color:var(--telekom-color-text-and-icon-primary-pressed)]",
  "enabled:active:after:bg-[color:var(--telekom-color-text-and-icon-primary-pressed)]",
  "data-[state=active]:text-[color:var(--telekom-color-text-and-icon-primary-standard)]",
  "data-[state=active]:after:h-[3px]",
  "data-[state=active]:after:bg-[color:var(--telekom-color-text-and-icon-primary-standard)]",
  "focus-visible:[outline:2px_solid_var(--telekom-color-functional-focus-standard)]",
  "focus-visible:outline-offset-0",
  "focus-visible:z-[1]",
  "focus-visible:data-[state=active]:after:left-[1%]",
  "focus-visible:data-[state=active]:after:w-[98%]",
  "disabled:cursor-default",
  "disabled:text-[color:var(--telekom-color-text-and-icon-disabled)]!",
  "disabled:after:bg-[color:var(--telekom-color-ui-border-disabled)]!"
);

/**
 * Port of scale-tab-header (telekom/scale, MPL-2.0).
 *
 * Inside ScaleTabNav this is the Radix Tabs trigger, so roving tabindex,
 * Left/Right/Home/End and aria-selected come from Radix. The header registers
 * itself with the nav, which is what lets a wrapper component such as
 * RegionSelector's TabItem return this header inside a fragment.
 */
/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export const ScaleTabHeader = forwardRef<
  HTMLButtonElement,
  ScaleTabHeaderProps
>(function ScaleTabHeader(
  {
    className,
    class: classProp,
    children,
    value,
    selected,
    size,
    small,
    disabled,
    onSelect,
    onScaleSelect,
    slot,
    onClick,
    type = "button",
    tabIndex,
    ...triggerProps
  },
  ref
) {
  void slot;

  const list = useContext(ScaleTabListContext);
  const instanceId = useId();
  const resolvedValue = list
    ? list.registerHeader(instanceId, value, Boolean(disabled))
    : value ?? "";

  const isLarge = size === "large";
  const isSmall = small || size === "small";

  const headerClass = cn(
    HEADER_CLASS,
    isLarge &&
      "h-[3.25rem] text-[length:var(--telekom-typography-font-size-callout)]",
    isSmall && "text-[length:var(--telekom-typography-font-size-small)]",
    className,
    classProp
  );

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (!disabled) {
      onScaleSelect?.(resolvedValue);
      onSelect?.(resolvedValue);
    }
    onClick?.(event);
  };

  if (list) {
    return (
      <Tabs.Trigger
        {...triggerProps}
        ref={ref}
        value={resolvedValue}
        disabled={disabled}
        type={type}
        className={headerClass}
        onClick={handleClick}
      >
        {children}
      </Tabs.Trigger>
    );
  }

  return (
    <button
      {...triggerProps}
      ref={ref}
      type={type}
      role="tab"
      aria-selected={selected ?? false}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      data-state={selected ? "active" : "inactive"}
      data-disabled={disabled || undefined}
      tabIndex={tabIndex ?? (disabled ? -1 : 0)}
      className={headerClass}
      onClick={handleClick}
    >
      {children}
    </button>
  );
});
