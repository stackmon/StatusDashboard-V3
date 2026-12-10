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

import "./ScaleTelekomFooter.css";
import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../shared/cn";

export type ScaleTelekomFooterType = "standard" | "minimal";

export interface ScaleTelekomFooterProps extends HTMLAttributes<HTMLDivElement> {
  type?: ScaleTelekomFooterType;
  /** Alias of `className` for markup written against the custom element. */
  class?: string;
  children?: ReactNode;
}

/**
 * Port of `scale-telekom-footer` (telekom/scale, MPL-2.0).
 *
 * The web component was light DOM on purpose: its stylesheet reached the
 * slotted notice and navigation links of `scale-telekom-footer-content`. The
 * port keeps that contract — the rules below are the only way to style markup
 * the consumer writes.
 */
/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export const ScaleTelekomFooter = forwardRef<HTMLDivElement, ScaleTelekomFooterProps>(
  function ScaleTelekomFooter(
    { type = "standard", className, class: classProp, children, ...rest },
    ref
  ) {
    return (
      <div
        ref={ref}
        data-type={type}
        className={cn("scale-port", "scale-telekom-footer", className, classProp)}
        {...rest}
      >
        {children}
      </div>
    );
  }
);
