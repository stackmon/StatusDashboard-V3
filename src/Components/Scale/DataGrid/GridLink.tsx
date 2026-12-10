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

import type { ReactNode } from "react";
import { cn } from "../shared/cn";

export interface GridLinkProps {
  href: string;
  target?: string;
  className?: string;
  children: ReactNode;
}

/**
 * Port of the `scale-link` states the grid's link/email/telephone cells used:
 * link colour, underline offset 0.1875em and hover/active/visited colours.
 * The scale design tokens in this project do not ship the
 * `--telekom-color-functional-interaction-subtle` underline token, so the
 * decoration colour falls back to currentColor (which is what the upstream
 * `var()` would have resolved to as well).
 */
export function GridLink({ href, target, className, children }: GridLinkProps) {
  return (
    <a
      href={href}
      target={target}
      rel={target === "_blank" ? "noreferrer noopener" : undefined}
      className={cn(
        "scale-port scale-link inline underline underline-offset-[0.1875em]",
        "[text-decoration-color:currentColor]",
        "text-[color:var(--telekom-color-text-and-icon-link-standard)]",
        "hover:text-[color:var(--telekom-color-text-and-icon-link-hovered)]",
        "active:text-[color:var(--telekom-color-text-and-icon-link-active)]",
        "visited:text-[color:var(--telekom-color-text-and-icon-link-visited)]",
        "focus-visible:outline-2 focus-visible:outline-offset-2",
        "focus-visible:outline-[var(--telekom-color-functional-focus-standard)]",
        className
      )}
    >
      {children}
    </a>
  );
}
