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

import * as RadixCheckbox from "@radix-ui/react-checkbox";
import { ScaleIcon } from "../icons";
import { cn } from "../shared/cn";

export interface GridCheckboxProps {
  checked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  /** Accessible name; the grid passes the column label or "Select". */
  ariaLabel?: string;
  className?: string;
  onCheckedChange?: (checked: boolean) => void;
}

/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export function GridCheckbox({
  checked,
  indeterminate,
  disabled,
  ariaLabel,
  className,
  onCheckedChange,
}: GridCheckboxProps) {
  return (
    <RadixCheckbox.Root
      checked={indeterminate ? "indeterminate" : Boolean(checked)}
      onCheckedChange={(value) => onCheckedChange?.(value === true)}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cn(
        "scale-port scale-checkbox box-border inline-flex h-[var(--telekom-spacing-composition-space-07)]",
        "w-[var(--telekom-spacing-composition-space-07)] shrink-0 items-center justify-center",
        "rounded-[var(--telekom-radius-small)] border border-[var(--telekom-color-ui-border-standard)]",
        "bg-transparent p-0 text-[color:var(--telekom-color-primary-standard)]",
        "transition-[background-color,border-color,color]",
        "[transition-duration:var(--telekom-motion-duration-transition)]",
        "[transition-timing-function:var(--telekom-motion-easing-standard)]",
        "focus-visible:outline-2 focus-visible:outline-offset-1",
        "focus-visible:outline-[var(--telekom-color-functional-focus-standard)]",
        !disabled && "cursor-pointer",
        !disabled && "hover:border-[var(--telekom-color-ui-border-hovered)]",
        !disabled && "hover:bg-[var(--telekom-color-ui-state-fill-hovered)]",
        "data-[state=checked]:border-[var(--telekom-color-primary-standard)]",
        "data-[state=checked]:bg-[var(--telekom-color-primary-standard)]",
        "data-[state=checked]:text-[color:var(--telekom-color-text-and-icon-white-standard)]",
        "data-[state=indeterminate]:border-[var(--telekom-color-primary-standard)]",
        "data-[state=indeterminate]:bg-[var(--telekom-color-primary-standard)]",
        "data-[state=indeterminate]:text-[color:var(--telekom-color-text-and-icon-white-standard)]",
        "disabled:cursor-not-allowed disabled:border-[var(--telekom-color-ui-border-disabled)]",
        "disabled:bg-[var(--telekom-color-ui-disabled)]",
        "disabled:text-[color:var(--telekom-color-text-and-icon-disabled)]",
        className
      )}
    >
      <RadixCheckbox.Indicator className="flex items-center justify-center">
        {indeterminate ? (
          <ScaleIcon name="action-minus" size={16} decorative />
        ) : (
          <ScaleIcon name="action-checkmark" size={16} decorative />
        )}
      </RadixCheckbox.Indicator>
    </RadixCheckbox.Root>
  );
}
