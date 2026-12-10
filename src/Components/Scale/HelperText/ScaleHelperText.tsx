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

import "./ScaleHelperText.css";
import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { ScaleIcon, type ScaleIconName } from "../icons";
import { cn } from "../shared/cn";
import type { ScaleValidationState } from "../shared/types";

export type ScaleHelperTextVariant = ScaleValidationState | "neutral";

export interface ScaleHelperTextProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Text form; when omitted, children are rendered instead. */
  helperText?: string;
  variant?: ScaleHelperTextVariant;
  /** Alias for className, kept for the web-component wrapper compatibility. */
  class?: string;
  children?: ReactNode;
}

function iconNameFor(variant: ScaleHelperTextVariant): ScaleIconName | null {
  if (variant === "informational" || variant === "warning") {
    return "alert-information";
  }
  if (variant === "danger") return "alert-error";
  if (variant === "success") return "action-success";
  return null;
}

/**
 * Port of scale-helper-text (telekom/scale, MPL-2.0).
 *
 * The icon sits after the text in the DOM but is displayed before it through
 * flex-direction: row-reverse, exactly as upstream. helperText is the string
 * API; children are the slot equivalent. neutral renders no icon.
 */
/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export const ScaleHelperText = forwardRef<HTMLDivElement, ScaleHelperTextProps>(
  function ScaleHelperText(
    {
      helperText,
      variant = "informational",
      className,
      class: classProp,
      children,
      ...rest
    },
    ref
  ) {
    const iconName = iconNameFor(variant);

    return (
      <div
        ref={ref}
        {...rest}
        className={cn("scale-port", "scale-helper-text", className, classProp)}
      >
        <div
          className={cn("helper-text", "helper-text--" + variant)}
          part="base"
        >
          <span part="text">{helperText ? helperText : children}</span>
          {iconName ? (
            <ScaleIcon
              hostClassName="helper-text__icon"
              name={iconName}
              decorative
            />
          ) : null}
        </div>
      </div>
    );
  }
);

ScaleHelperText.displayName = "ScaleHelperText";
