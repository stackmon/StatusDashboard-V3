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

import "./ScaleDivider.css";
import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../shared/cn";

export interface ScaleDividerProps extends HTMLAttributes<HTMLDivElement> {
  vertical?: boolean;
  /** Alias for className, kept for the web-component wrapper compatibility. */
  class?: string;
  className?: string;
}

/**
 * Port of scale-divider (telekom/scale, MPL-2.0).
 *
 * Two layers as in the shadow root: the host carries .scale-divider (width,
 * height and the component tokens) and the inner .divider owns the padding and
 * the actual rule. className goes on the host, matching the custom element.
 */
/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export const ScaleDivider = forwardRef<HTMLDivElement, ScaleDividerProps>(
  function ScaleDivider(
    { vertical = false, className, class: classProp, ...rest },
    ref
  ) {
    return (
      <div
        ref={ref}
        className={cn("scale-port", "scale-divider", className, classProp)}
        {...rest}
      >
        <div
          className={cn("divider", vertical && "divider--vertical")}
          aria-hidden="true"
        >
          {vertical ? (
            <span className="divider__vertical" />
          ) : (
            <hr className="divider__horizontal" />
          )}
        </div>
      </div>
    );
  }
);

ScaleDivider.displayName = "ScaleDivider";
