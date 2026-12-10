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

import type { MouseEvent, ReactNode } from "react";
import { cn } from "../shared/cn";
import "../Button/ScaleButton.css";

export type GridButtonVariant =
  | "primary"
  | "secondary"
  | "secondary-white"
  | "ghost";

export interface GridButtonClassOptions {
  variant?: GridButtonVariant;
  size?: "small" | "large";
  iconOnly?: boolean;
  disabled?: boolean;
  className?: string;
}

/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export function gridButtonClasses(options: GridButtonClassOptions = {}): string {
  const {
    variant = "primary",
    size = "large",
    iconOnly,
    disabled,
    className,
  } = options;

  return cn(
    "scale-port scale-button button",
    "button--variant-" + variant,
    "button--size-" + size,
    iconOnly && "button--icon-only",
    disabled && "button--disabled",
    className
  );
}

export interface GridButtonProps extends GridButtonClassOptions {
  href?: string;
  target?: string;
  rel?: string;
  ariaLabel?: string;
  title?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  children?: ReactNode;
}

/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export function GridButton({
  variant = "primary",
  size = "large",
  iconOnly,
  disabled,
  href,
  target,
  rel,
  ariaLabel,
  title,
  className,
  onClick,
  children,
}: GridButtonProps) {
  const classes = gridButtonClasses({
    variant,
    size,
    iconOnly,
    disabled,
    className,
  });

  if (href) {
    return (
      <a
        href={disabled ? undefined : href}
        target={target}
        rel={rel}
        aria-disabled={disabled ? "true" : undefined}
        aria-label={ariaLabel}
        title={title}
        className={classes}
        onClick={disabled ? (event) => event.preventDefault() : onClick}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={ariaLabel}
      title={title}
      className={classes}
      onClick={disabled ? undefined : onClick}
    >
      {children}
    </button>
  );
}
