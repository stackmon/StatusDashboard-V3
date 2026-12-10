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

import "./ScaleLoadingSpinner.css";
import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../shared/cn";

export type ScaleLoadingSpinnerSize = "small" | "large";
export type ScaleLoadingSpinnerVariant = "primary" | "white";
export type ScaleLoadingSpinnerAlignment = "horizontal" | "vertical";

export interface ScaleLoadingSpinnerProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Visible label next to/below the spinner. */
  text?: string;
  /** Hidden label announced to assistive technology; falls back to text. */
  accessibilityTitle?: string;
  size?: ScaleLoadingSpinnerSize;
  variant?: ScaleLoadingSpinnerVariant;
  alignment?: ScaleLoadingSpinnerAlignment;
  /** Alias for className, kept for the web-component wrapper compatibility. */
  class?: string;
}

/**
 * Port of scale-loading-spinner (telekom/scale, MPL-2.0).
 *
 * Two layers: .scale-loading-spinner is the host (inline-flex and the
 * component tokens) and .spinner is the inner flex track. The visible text is
 * decorative because the accessible label lives in a visually hidden live
 * region inside role="status"; that avoids announcing the label twice.
 */
/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export const ScaleLoadingSpinner = forwardRef<
  HTMLDivElement,
  ScaleLoadingSpinnerProps
>(function ScaleLoadingSpinner(
  {
    text,
    accessibilityTitle,
    size = "small",
    variant = "primary",
    alignment = "horizontal",
    className,
    class: classProp,
    ...rest
  },
  ref
) {
  const label = accessibilityTitle || text || "Loading";

  return (
    <div
      ref={ref}
      {...rest}
      className={cn(
        "scale-port",
        "scale-loading-spinner",
        className,
        classProp
      )}
      role="status"
    >
      <div
        className={cn(
          "spinner",
          "spinner--alignment-" + alignment,
          "spinner--variant-" + variant,
          "spinner--size-" + size,
          text && "spinner--text"
        )}
      >
        <div className="spinner__container">
          <svg className="spinner__circle" viewBox="0 0 50 50" aria-hidden="true">
            <circle
              className="path"
              cx="25"
              cy="25"
              r="22.5"
              fill="none"
              strokeWidth="4"
            />
          </svg>
          <svg
            className="spinner__circle-background"
            viewBox="0 0 50 50"
            aria-hidden="true"
          >
            <circle
              className="path"
              cx="25"
              cy="25"
              r="22.5"
              fill="none"
              strokeWidth="4"
            />
          </svg>
        </div>
        <span className="sr-only">{label}</span>
        {text ? (
          <div className="spinner__text" aria-hidden="true">
            {text}
          </div>
        ) : null}
      </div>
    </div>
  );
});

ScaleLoadingSpinner.displayName = "ScaleLoadingSpinner";
