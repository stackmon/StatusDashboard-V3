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

import type { ChangeEvent } from "react";
import { ScaleIcon } from "../icons";
import { cn } from "../shared/cn";

export interface GridSwitchProps {
  checked?: boolean;
  disabled?: boolean;
  size?: "small" | "large";
  /** Accessible name for the control. */
  ariaLabel?: string;
  className?: string;
  onChange?: (checked: boolean) => void;
}

/**
 * Port of scale-switch, used by the `checkbox` cell when `style: "switch"`.
 *
 * Radix ships no switch primitive and the contract forbids adding one, so this
 * is a native checkbox input with the upstream track/thumb markup. Small is
 * 42x24, large is 56x32, the thumb is inset by 2px and the checked thumb slides
 * to `width - height + offset`.
 */
export function GridSwitch({
  checked,
  disabled,
  size = "large",
  ariaLabel,
  className,
  onChange,
}: GridSwitchProps) {
  const small = size === "small";

  return (
    <span
      className={cn(
        "scale-port scale-switch relative inline-block",
        checked ? "switch--checked" : "switch",
        small ? "switch--size-small" : "switch--size-large",
        disabled && "switch--disabled",
        className
      )}
    >
      <label className="switch__wrapper flex cursor-pointer items-center">
        <input
          type="checkbox"
          className="switch__control absolute top-0 m-0 opacity-0"
          style={{
            width: small ? 42 : 56,
            height: small ? 24 : 32,
          }}
          checked={Boolean(checked)}
          disabled={disabled}
          aria-label={ariaLabel}
          onChange={(event: ChangeEvent<HTMLInputElement>) =>
            onChange?.(event.target.checked)
          }
        />
        <span
          aria-hidden="true"
          className={cn(
            "switch__toggle relative block transition-[background]",
            "[transition-duration:var(--telekom-motion-duration-immediate)]",
            "[transition-timing-function:var(--telekom-motion-easing-standard)]",
            "rounded-[1em]",
            checked
              ? "bg-[var(--telekom-color-primary-standard)]"
              : "bg-[var(--telekom-color-ui-faint)]"
          )}
          style={{ width: small ? 42 : 56, height: small ? 24 : 32 }}
        >
          <span
            aria-hidden="true"
            className={cn(
              "switch__thumb relative z-[2] box-border block rounded-full",
              "border border-[rgba(0,0,0,0.04)] bg-[var(--telekom-color-ui-white)]",
              "shadow-[0_0_2px_0_rgba(0,0,0,0.24),0_2px_4px_0_rgba(0,0,0,0.24),0_4px_12px_0_rgba(0,0,0,0.26)]",
              "transition-[margin,width,height,background,color]",
              "[transition-duration:var(--telekom-motion-duration-immediate)]",
              "[transition-timing-function:var(--telekom-motion-easing-standard)]"
            )}
            style={{
              width: (small ? 24 : 32) - 4,
              height: (small ? 24 : 32) - 4,
              margin: 2,
              marginInlineStart: checked
                ? (small ? 42 : 56) - (small ? 24 : 32) + 2
                : 2,
            }}
          >
            <span
              className={cn(
                "flex h-full items-center justify-center",
                checked
                  ? "text-[color:var(--telekom-color-text-and-icon-white-standard)]"
                  : "text-transparent"
              )}
            >
              <ScaleIcon
                name="action-checkmark"
                size={12}
                decorative
                selected
              />
            </span>
          </span>
          <span
            aria-hidden="true"
            className="switch__io-text absolute top-0 left-0 z-[1] flex h-full w-1/2 items-center justify-center"
            style={{
              lineHeight: 0,
              marginLeft: checked ? 2 : "calc(50% - 2px)",
              color: checked
                ? "var(--telekom-color-text-and-icon-white-standard)"
                : undefined,
            }}
          >
            {checked ? "I" : "0"}
          </span>
        </span>
      </label>
    </span>
  );
}
