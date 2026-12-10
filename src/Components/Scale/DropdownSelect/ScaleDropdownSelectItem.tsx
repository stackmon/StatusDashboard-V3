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

import "./ScaleDropdownSelect.css";
import * as Select from "@radix-ui/react-select";
import {
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { ScaleIcon } from "../icons";
import { cn } from "../shared/cn";
import { toInternalValue } from "./emptyValue";

export interface ScaleDropdownSelectItemProps
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "value" | "children" | "className" | "onSelect" | "prefix"
  > {
  /** The option value. "" is supported for "All …" choices. */
  value: string;
  disabled?: boolean;
  prefix?: ReactNode;
  suffix?: ReactNode;
  /** Text read out by the trigger; defaults to a string child. */
  textValue?: string;
  className?: string;
  /** Alias for className, kept for the web-component wrapper compatibility. */
  class?: string;
  children?: ReactNode;
}

/**
 * Port of scale-dropdown-select-item (telekom/scale, MPL-2.0).
 *
 * Radix owns selection, focus and typeahead; this component supplies the
 * three-part slot layout (prefix, label, suffix) and the selected checkmark.
 * The item root itself is the host layer so callers can style items directly.
 */
/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export const ScaleDropdownSelectItem = forwardRef<
  HTMLDivElement,
  ScaleDropdownSelectItemProps
>(function ScaleDropdownSelectItem(props, ref) {
  const {
    value,
    disabled = false,
    prefix,
    suffix,
    textValue,
    className,
    class: classProp,
    children,
    ...rest
  } = props;

  const resolvedTextValue =
    textValue ??
    (typeof children === "string" || typeof children === "number"
      ? String(children)
      : undefined);

  return (
    <Select.Item
      {...rest}
      ref={ref}
      value={toInternalValue(value) ?? value}
      disabled={disabled}
      textValue={resolvedTextValue}
      className={cn(
        "scale-port",
        "scale-dropdown-select-item",
        "select__item",
        className,
        classProp
      )}
    >
      {prefix != null ? (
        <span className="select__item-affix">{prefix}</span>
      ) : null}
      <span className="select__item-label">
        <Select.ItemText>{children}</Select.ItemText>
      </span>
      {suffix != null ? (
        <span className="select__item-affix">{suffix}</span>
      ) : null}
      <Select.ItemIndicator className="select__item-indicator">
        <ScaleIcon name="action-checkmark" size={16} decorative />
      </Select.ItemIndicator>
    </Select.Item>
  );
});

ScaleDropdownSelectItem.displayName = "ScaleDropdownSelectItem";
