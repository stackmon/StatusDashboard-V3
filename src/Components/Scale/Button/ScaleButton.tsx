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

import "./ScaleButton.css";
import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  type HTMLAttributes,
  type MouseEventHandler,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { ScaleIcon, type ScaleIconProps } from "../icons";
import { cn } from "../shared/cn";

export type ScaleButtonVariant =
  | "primary"
  | "secondary"
  | "secondary-white"
  | "ghost";
export type ScaleButtonSize = "small" | "large";
export type ScaleButtonIconPosition = "before" | "after";

export interface ScaleButtonProps
  extends Omit<HTMLAttributes<HTMLElement>, "children" | "onClick"> {
  variant?: ScaleButtonVariant;
  size?: ScaleButtonSize;
  /** When set, the button renders as an anchor. */
  href?: string;
  target?: string;
  download?: string | boolean;
  disabled?: boolean;
  iconOnly?: boolean;
  /** Icon position; auto-detected from a trailing <ScaleIcon /> when omitted. */
  iconPosition?: ScaleButtonIconPosition;
  type?: "button" | "submit" | "reset";
  name?: string;
  value?: string;
  /** Alias for className, kept for the web-component wrapper compatibility. */
  class?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  children?: ReactNode;
}

const DEFAULT_ICON_SIZE = 24;

function iconSizeFor(size: ScaleButtonSize) {
  return size === "small" ? 16 : 20;
}

function isScaleIcon(node: ReactNode): node is ReactElement<ScaleIconProps> {
  return isValidElement(node) && node.type === ScaleIcon;
}

function isVisibleChild(node: ReactNode) {
  if (node == null || typeof node === "boolean") return false;
  if (typeof node === "string") return node.trim() !== "";
  return true;
}

/**
 * The web component set child icon sizes to 16/20 through
 * setChildrenIconSize(). React elements are cloned instead of reaching into
 * the DOM; an explicitly sized icon is left alone unless it still uses the
 * source default of 24.
 */
function resizeIcons(children: ReactNode, size: ScaleButtonSize) {
  const nextSize = iconSizeFor(size);

  return Children.map(children, (child) => {
    if (!isScaleIcon(child)) return child;
    if (child.props.size != null && child.props.size !== DEFAULT_ICON_SIZE) {
      return child;
    }
    return cloneElement(child, { size: nextSize });
  });
}

/**
 * Port of scale-button (telekom/scale, MPL-2.0).
 *
 * Two layers are preserved: the host span carries .scale-button and its
 * component-scoped custom properties, the native button/anchor is the shadow
 * root equivalent. The host keeps className/class so callers can size the
 * component exactly as they did the custom element.
 */
export const ScaleButton = forwardRef<
  HTMLButtonElement | HTMLAnchorElement,
  ScaleButtonProps
>(function ScaleButton(
  {
    variant = "primary",
    size = "large",
    href,
    target,
    download,
    disabled = false,
    iconOnly = false,
    iconPosition,
    type = "button",
    name,
    value,
    className,
    class: classProp,
    onClick,
    children,
    rel,
    ...rest
  },
  ref
) {
  const visibleChildren = Children.toArray(children).filter(isVisibleChild);
  const lastVisible = visibleChildren[visibleChildren.length - 1];
  const resolvedIconPosition: ScaleButtonIconPosition =
    iconPosition ??
    (visibleChildren.length > 1 && isScaleIcon(lastVisible) ? "after" : "before");

  const buttonClasses = cn(
    "button",
    "button--variant-" + variant,
    "button--size-" + size,
    iconOnly ? "button--icon-only" : "button--icon-" + resolvedIconPosition,
    disabled && "button--disabled"
  );
  const hostClasses = cn("scale-port", "scale-button", className, classProp);
  const content = resizeIcons(children, size);

  if (href) {
    return (
      <span className={hostClasses}>
        <a
          ref={ref as Ref<HTMLAnchorElement>}
          {...rest}
          className={buttonClasses}
          role="link"
          href={disabled ? undefined : href}
          target={target}
          download={download}
          rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)}
          aria-disabled={disabled ? "true" : undefined}
          onClick={(event) => {
            if (disabled) {
              event.preventDefault();
              event.stopPropagation();
              return;
            }
            onClick?.(event);
          }}
        >
          {content}
        </a>
      </span>
    );
  }

  return (
    <span className={hostClasses}>
      <button
        ref={ref as Ref<HTMLButtonElement>}
        {...rest}
        className={buttonClasses}
        type={type}
        name={name}
        value={value}
        disabled={disabled}
        onClick={onClick as MouseEventHandler<HTMLButtonElement> | undefined}
      >
        {content}
      </button>
    </span>
  );
});

ScaleButton.displayName = "ScaleButton";
