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

import type { MouseEventHandler } from "react";
import { cn } from "../shared/cn";

/** The four-square Telekom brand mark, drawn from the upstream path. */
const LOGO_PATH =
  "M7.6 25.1H0v-7.6h7.6v7.6ZM0 0v12.9h2.3v-.4c0-6.1 3.4-9.9 9.9-9.9h.4V30c0 3.8-1.5 5.3-5.3 5.3H6.1V38h19.8v-2.7h-1.1c-3.8 0-5.3-1.5-5.3-5.3V2.7h.4c6.5 0 9.9 3.8 9.9 9.9v.4h2.3V0H0Zm24.3 25.1h7.6v-7.6h-7.6v7.6Z";

export interface TelekomLogoProps {
  /** `white` puts the mark on the brand surface, `magenta` on a plain one. */
  variant?: "magenta" | "white";
  transparent?: boolean;
  href?: string;
  /** Accessible name of the mark; also used as the link title. */
  logoTitle?: string;
  logoHideTitle?: boolean;
  /** Removes the mark from the tab order when it is not a link. */
  focusable?: boolean;
  onClick?: MouseEventHandler<HTMLElement>;
  className?: string;
}

/**
 * Port of `scale-logo` / `scale-logo-svg` (telekom/scale, MPL-2.0).
 *
 * Sizing is driven by custom properties so the header and the footer scale the
 * same mark: `--_logo-size` is the box, `--_logo-svg-size` the glyph.
 */
export function TelekomLogo({
  variant = "magenta",
  transparent,
  href,
  logoTitle = "Telekom Logo",
  logoHideTitle,
  focusable = true,
  onClick,
  className,
}: TelekomLogoProps) {
  // `transparent` and `variant="white"` are both attribute-driven and would
  // collide as two data-* utilities on the same element, so the surface is
  // chosen here instead of in CSS.
  const surface = transparent
    ? "bg-transparent"
    : variant === "white"
      ? "bg-[var(--telekom-color-primary-standard)]"
      : "bg-[var(--telekom-color-background-canvas)]";

  const shared = {
    title: logoHideTitle ? undefined : logoTitle,
    tabIndex: focusable ? undefined : -1,
    onClick,
    "data-part": "logo",
    "data-variant": variant,
    "data-transparent": transparent ? "" : undefined,
    className: cn(
      "scale-port",
      "scale-telekom-logo",
      "relative inline-flex items-center justify-center",
      surface,
      "h-[var(--_logo-size,38px)]",
      "focus-visible:rounded-[var(--telekom-radius-extra-small)]",
      "focus-visible:outline-[length:var(--telekom-line-weight-highlight)]",
      "focus-visible:outline-[color:var(--telekom-color-functional-focus-standard)]",
      "focus-visible:outline-offset-2",
      className
    ),
  };

  const glyph = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 38"
      role="img"
      aria-label={logoHideTitle ? undefined : logoTitle}
      fill={
        variant === "white"
          ? "var(--telekom-color-ui-white)"
          : "var(--telekom-color-primary-standard)"
      }
      className="mt-[var(--_logo-svg-top,0)] h-[var(--_logo-svg-size,var(--_logo-size,38px))]"
    >
      <path d={LOGO_PATH} />
    </svg>
  );

  /*
   * Without a link the mark is not interactive, so it renders as a span:
   * upstream defaulted to `javascript:void(0)`, which React blocks (and an
   * empty link should not be in the tab order anyway).
   */
  return href ? (
    <a href={href} {...shared}>
      {glyph}
    </a>
  ) : (
    <span {...shared}>{glyph}</span>
  );
}
