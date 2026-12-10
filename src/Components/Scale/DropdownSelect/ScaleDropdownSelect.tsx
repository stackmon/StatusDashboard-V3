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
  Children,
  forwardRef,
  useId,
  useState,
  type CSSProperties,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { ScaleHelperText } from "../HelperText";
import { ScaleIcon } from "../icons";
import { cn } from "../shared/cn";
import { fromInternalValue, toInternalValue } from "./emptyValue";

/** Event-shaped payload emitted through the onScaleChange compatibility alias. */
export interface ScaleDropdownSelectChangeEvent {
  type: "scale-change";
  target: { value: string; name?: string };
  currentTarget: { value: string; name?: string };
  detail: { value: string };
}

export interface ScaleDropdownSelectProps
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "children" | "className" | "onChange" | "defaultValue"
  > {
  label?: ReactNode;
  placeholder?: ReactNode;
  helperText?: ReactNode;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  value?: string | null;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onScaleChange?: (event: ScaleDropdownSelectChangeEvent) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onScaleFocus?: (event: FocusEvent<HTMLButtonElement>) => void;
  onScaleBlur?: (event: FocusEvent<HTMLButtonElement>) => void;
  onScaleKeydown?: (event: KeyboardEvent<HTMLButtonElement>) => void;
  /** Trigger width (default), a pixel number, or any CSS width string. */
  menuWidth?: number | string | "trigger";
  emptyText?: ReactNode;
  hideLabelVisually?: boolean;
  name?: string;
  comboboxId?: string;
  className?: string;
  /** Alias for className, kept for the web-component wrapper compatibility. */
  class?: string;
  children?: ReactNode;
}

function changeEvent(
  value: string,
  name?: string
): ScaleDropdownSelectChangeEvent {
  return {
    type: "scale-change",
    target: { value, name },
    currentTarget: { value, name },
    detail: { value },
  };
}

/**
 * Port of scale-dropdown-select (telekom/scale, MPL-2.0) on top of Radix
 * Select. The host/root layers are preserved, the label floats over the
 * trigger, and the option list is portaled so it can escape overflow; the
 * portal keeps the 110 stacking level so it sits above the modal backdrop.
 */
/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export const ScaleDropdownSelect = forwardRef<
  HTMLDivElement,
  ScaleDropdownSelectProps
>(function ScaleDropdownSelect(props, ref) {
  const {
    label,
    placeholder,
    helperText,
    invalid = false,
    disabled = false,
    required = false,
    value,
    defaultValue,
    onValueChange,
    onScaleChange,
    open,
    defaultOpen = false,
    onOpenChange,
    onScaleFocus,
    onScaleBlur,
    onScaleKeydown,
    menuWidth,
    emptyText,
    hideLabelVisually = false,
    name,
    comboboxId,
    className,
    class: classProp,
    children,
    id,
    ...rest
  } = props;

  const generatedId = useId();
  const triggerId =
    comboboxId ?? `scale-dropdown-select-${generatedId.replace(/[:«»]/g, "")}`;
  const labelId = `${triggerId}-label`;
  const helperId = `${triggerId}-helper`;

  const [innerValue, setInnerValue] = useState<string | undefined>(defaultValue);
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const valueControlled = value !== undefined;
  const externalValue = valueControlled ? value ?? undefined : innerValue;
  const radixValue = toInternalValue(externalValue) ?? "";
  const isOpen = open ?? innerOpen;
  const hasValue = externalValue != null && externalValue !== "";
  const floating =
    isOpen || hasValue || label == null || hideLabelVisually;

  const {
    "aria-describedby": ariaDescribedBy,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    ...rootProps
  } = rest;

  const empty = Children.toArray(children).length === 0;

  const describedBy =
    [helperText ? helperId : null, ariaDescribedBy].filter(Boolean).join(" ") ||
    undefined;
  const labelledBy =
    [label != null ? labelId : null, ariaLabelledBy]
      .filter(Boolean)
      .join(" ") || undefined;

  const handleValueChange = (next: string) => {
    const nextValue = fromInternalValue(next);
    if (!valueControlled) setInnerValue(nextValue);
    onValueChange?.(nextValue);
    onScaleChange?.(changeEvent(nextValue, name));
  };

  const handleOpenChange = (next: boolean) => {
    if (open === undefined) setInnerOpen(next);
    onOpenChange?.(next);
  };

  const menuStyle: CSSProperties | undefined =
    menuWidth != null && menuWidth !== "trigger"
      ? { width: menuWidth }
      : undefined;

  return (
    <Select.Root
      value={radixValue}
      onValueChange={handleValueChange}
      open={isOpen}
      onOpenChange={handleOpenChange}
      disabled={disabled}
      required={required}
      name={name}
    >
      <div
        ref={ref}
        id={id}
        {...rootProps}
        className={cn(
          "scale-port",
          "scale-dropdown-select",
          "block",
          "w-full",
          className,
          classProp
        )}
        data-disabled={disabled ? "" : undefined}
        data-invalid={invalid ? "" : undefined}
      >
        <div
          className={`${cn("select", "relative")} ${[
            hasValue && "select--has-value",
            isOpen && "select--open",
            disabled && "select--disabled",
            invalid && "select--invalid",
            floating && "select--floating",
            (label == null || hideLabelVisually) && "select--no-label",
            hideLabelVisually && "select--hide-label",
          ]
            .filter(Boolean)
            .join(" ")}`.trim()}
        >
          {label != null ? (
            <label id={labelId} htmlFor={triggerId} className="select__label">
              {label}
            </label>
          ) : null}

          <Select.Trigger
            id={triggerId}
            type="button"
            className="select__trigger"
            data-placeholder={!hasValue ? "" : undefined}
            disabled={disabled}
            aria-labelledby={labelledBy}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            aria-required={required || undefined}
            onFocus={onScaleFocus}
            onBlur={onScaleBlur}
            onKeyDown={onScaleKeydown}
          >
            <span className="select__value">
              {hasValue ? (
                <Select.Value
                  placeholder={floating ? placeholder : undefined}
                />
              ) : null}
            </span>
            <Select.Icon className="select__icon">
              <ScaleIcon
                name={
                  isOpen
                    ? "navigation-collapse-up"
                    : "navigation-collapse-down"
                }
                size={20}
                decorative
              />
            </Select.Icon>
          </Select.Trigger>

          {helperText != null ? (
            <div id={helperId} className="mt-3">
              <ScaleHelperText
                variant={invalid ? "danger" : "informational"}
                helperText={
                  typeof helperText === "string" ? helperText : undefined
                }
              >
                {typeof helperText === "string" ? undefined : helperText}
              </ScaleHelperText>
            </div>
          ) : null}

          <Select.Portal>
            <Select.Content
              position="popper"
              sideOffset={4}
              align="start"
              collisionPadding={8}
              className={cn(
                "select__listbox",
                "z-[110]",
                (menuWidth == null || menuWidth === "trigger") &&
                  "w-[var(--radix-select-trigger-width)]"
              )}
              style={menuStyle}
            >
              <Select.Viewport className="select__viewport">
                {empty ? (
                  <div className="select__empty">
                    {emptyText ?? "No options"}
                  </div>
                ) : (
                  children
                )}
              </Select.Viewport>
            </Select.Content>
          </Select.Portal>
        </div>
      </div>
    </Select.Root>
  );
});

ScaleDropdownSelect.displayName = "ScaleDropdownSelect";
