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

import "./icon.css";
import { forwardRef, type SVGAttributes } from "react";
import { cn } from "../shared/cn";
import { iconMarkup, type ScaleIconName } from "./registry";

export interface ScaleIconProps
  extends Omit<SVGAttributes<SVGSVGElement>, "name" | "color"> {
  /** The icon registry key, e.g. "action-checkmark". */
  name: ScaleIconName;
  /** Width and height in pixels. The source viewBox is preserved. */
  size?: number;
  /** SVG fill. Defaults to currentColor. */
  fill?: string;
  /** Alias for fill when fill is currentColor. */
  color?: string;
  /** Render the selected variant when the icon ships one. */
  selected?: boolean;
  /** Hide the icon from assistive technology. */
  decorative?: boolean;
  /** Accessible name. Renders a <title> element. */
  accessibilityTitle?: string;
  /** Allow the icon to receive keyboard focus. */
  focusable?: boolean;
  hostClassName?: string;
  /** Web-component slot name, read by the parent layout component. */
  slot?: string;
  /** Alias for className, used by blueprint JSX written for the web component. */
  class?: string;
}

export type ScaleIconComponentProps = Omit<ScaleIconProps, "name">;

/**
 * Port of scale-icon and its generated icon children.
 *
 * The custom element had two layers: the generated host element
 * (display: inline-flex) and the inner svg.scale-icon. Both are kept so icon
 * baselines and flex alignment match the web component.
 */
export const ScaleIcon = forwardRef<SVGSVGElement, ScaleIconProps>(
  function ScaleIcon(
    {
      name,
      size = 24,
      fill = "currentColor",
      color = "currentColor",
      selected,
      decorative,
      accessibilityTitle,
      focusable,
      className,
      class: classProp,
      hostClassName,
      slot: _slot,
      ...rest
    },
    ref
  ) {
    const icon = iconMarkup[name];
    const markup =
      selected && icon.selected ? icon.selected : icon.default;
    const resolvedFill = fill === "currentColor" ? color : fill;

    return (
      <span
        className={cn("scale-icon-host", hostClassName)}
        data-scale-icon={name}
      >
        <svg
          ref={ref}
          className={cn("scale-icon", className, classProp)}
          xmlns="http://www.w3.org/2000/svg"
          width={size}
          height={size}
          viewBox={icon.viewBox}
          role="img"
          aria-hidden={decorative ? true : undefined}
          tabIndex={focusable ? 0 : undefined}
          {...rest}
        >
          {accessibilityTitle ? <title>{accessibilityTitle}</title> : null}
          <g
            fill={resolvedFill}
            dangerouslySetInnerHTML={{ __html: markup }}
          />
        </svg>
      </span>
    );
  }
);
