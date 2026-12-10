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

import "./ScaleTag.css";
import {
  forwardRef,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import { ScaleIcon } from "../icons";
import { cn } from "../shared/cn";

export type ScaleTagColor =
  | "standard"
  | "yellow"
  | "green"
  | "orange"
  | "red"
  | "cyan"
  | "violet"
  | "brown"
  | "olive"
  | "teal"
  | "black"
  | "dismissable";
export type ScaleTagSize = "small" | "large";
export type ScaleTagType = "standard" | "strong";

export interface ScaleTagProps
  extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  color?: ScaleTagColor;
  size?: ScaleTagSize;
  /** Upstream type prop; strong is the filled dashboard chip. */
  type?: ScaleTagType;
  /** Backwards-compatible alias for type="strong". */
  strong?: boolean;
  /** When set, the tag content renders as an anchor. */
  href?: string;
  target?: string;
  rel?: string;
  /** Renders the close button and wires the onDismiss callback. */
  dismissable?: boolean;
  disabled?: boolean;
  /** Accessible label of the close button. */
  dismissText?: string;
  onDismiss?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Alias for className, kept for the web-component wrapper compatibility. */
  class?: string;
  children: ReactNode;
}

/**
 * Port of scale-tag (telekom/scale, MPL-2.0).
 *
 * The web component had two layers: the custom element itself, which the
 * stylesheet's :host block styles, and the inner .tag element inside its
 * shadow root. Both layers matter, so the port keeps them separate.
 *
 * The close button is deliberately a native button: no Radix, no synthetic
 * keyboard handling. Enter/Space, focus-visible and the disabled state all come
 * from the platform, and the click is stopped before the tag's anchor (when
 * present) can navigate.
 */
/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export const ScaleTag = forwardRef<HTMLSpanElement, ScaleTagProps>(
  function ScaleTag(
    {
      color = "standard",
      size = "small",
      type,
      strong,
      href,
      target = "_self",
      rel,
      dismissable = false,
      disabled = false,
      dismissText = "dismiss",
      onDismiss,
      className,
      class: classProp,
      children,
      ...rest
    },
    ref
  ) {
    const resolvedType: ScaleTagType = type ?? (strong ? "strong" : "standard");
    const interactive = Boolean(href) && !disabled;
    const tagClassName = cn(
      "tag",
      "tag--color-" + color,
      "tag--size-" + size,
      "tag--type-" + resolvedType,
      Boolean(href) && "tag--link",
      dismissable && "tag--dismissable",
      disabled && "tag--disabled"
    );
    const hostClassName = cn("scale-port", "scale-tag", className, classProp);
    const closeButton = dismissable ? (
      <button
        type="button"
        className="tag__dismiss"
        disabled={disabled}
        aria-label={dismissText}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          if (disabled) return;
          onDismiss?.(event);
        }}
      >
        <ScaleIcon name="action-close" size={16} decorative />
      </button>
    ) : null;

    return (
      <span
        ref={ref}
        {...rest}
        className={hostClassName}
        aria-disabled={disabled ? "true" : undefined}
      >
        {interactive ? (
          <a
            className={tagClassName}
            href={href}
            target={target}
            rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)}
          >
            {children}
            {closeButton}
          </a>
        ) : (
          <span className={tagClassName}>
            {children}
            {closeButton}
          </span>
        )}
      </span>
    );
  }
);

ScaleTag.displayName = "ScaleTag";
