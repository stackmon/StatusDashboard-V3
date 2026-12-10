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

import "./ScaleTextField.css";
import {
  forwardRef,
  useCallback,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { ScaleHelperText } from "../HelperText";
import { ScaleIcon } from "../icons";
import { cn } from "../shared/cn";

export type ScaleTextFieldVariant = "success" | "warning" | "danger";

/** Event-shaped payload emitted through the onScaleChange compatibility alias. */
export interface ScaleTextFieldChangeEvent {
  type: "scale-change";
  target: { value: string; name?: string };
  currentTarget: { value: string; name?: string };
  detail: { value: string };
}

export interface ScaleTextFieldProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    | "size"
    | "value"
    | "defaultValue"
    | "onChange"
    | "onInput"
    | "prefix"
    | "children"
    | "className"
  > {
  className?: string;
  /** Web-component alias for inputMode. */
  inputModeType?: InputHTMLAttributes<HTMLInputElement>["inputMode"];
  /** Visible label; the control is labelled by it. */
  label?: ReactNode;
  /** Validation message; also switches the field to the danger colour. */
  helperText?: string;
  invalid?: boolean;
  disabled?: boolean;
  /** Native readOnly, plus the web-component spelling. */
  readonly?: boolean;
  required?: boolean;
  clearable?: boolean;
  /** Renders a password control with a show/hide action. */
  password?: boolean;
  /** Shows the character counter below the control. */
  counter?: boolean;
  prefix?: ReactNode;
  suffix?: ReactNode;
  variant?: ScaleTextFieldVariant;
  transparent?: boolean;
  hideLabelVisually?: boolean;
  value?: string | number | null;
  defaultValue?: string | number;
  /** Value-first change handler. */
  onChange?: (value: string, event: ChangeEvent<HTMLInputElement>) => void;
  /** Native input event, emitted for every keystroke and for clear. */
  onInput?: (event: ChangeEvent<HTMLInputElement>) => void;
  onScaleInput?: (event: ChangeEvent<HTMLInputElement>) => void;
  onScaleChange?: (event: ScaleTextFieldChangeEvent) => void;
  onScaleFocus?: (event: FocusEvent<HTMLInputElement>) => void;
  onScaleBlur?: (event: FocusEvent<HTMLInputElement>) => void;
  onScaleKeydown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  /** Id of the native input; a generated one is used when omitted. */
  inputId?: string;
  /** Web-component alias for autoComplete. */
  inputAutocomplete?: string;
  /** Web-component alias for autoFocus. */
  inputAutofocus?: boolean;
  /** Web-component alias for aria-details. */
  ariaDetailsId?: string;
  /** Alias for className, kept for the web-component wrapper compatibility. */
  class?: string;
}

const NUMERIC_TYPES = new Set([
  "number",
  "range",
  "date",
  "datetime-local",
  "month",
  "time",
  "week",
]);

const RIGHT_PADDING = [31, 48, 84, 120];

function toText(value: unknown) {
  return value == null ? "" : String(value);
}

function changeEvent(value: string, name?: string): ScaleTextFieldChangeEvent {
  return {
    type: "scale-change",
    target: { value, name },
    currentTarget: { value, name },
    detail: { value },
  };
}

/**
 * Port of scale-text-field (telekom/scale, MPL-2.0).
 *
 * The two layers are preserved: .scale-text-field is the host, .text-field is
 * the shadow-root equivalent that holds the label, the native input and the
 * helper/counter row. The 44px control geometry comes from the source; see
 * ScaleTextField.css for the state matrix that cannot be expressed as
 * utilities without losing the token chain.
 */
/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export const ScaleTextField = forwardRef<HTMLInputElement, ScaleTextFieldProps>(
  function ScaleTextField(props, ref) {
    const {
      label,
      helperText,
      invalid = false,
      disabled = false,
      readOnly,
      readonly,
      required = false,
      clearable = false,
      password = false,
      counter = false,
      prefix,
      suffix,
      variant,
      transparent = false,
      hideLabelVisually = false,
      value,
      defaultValue,
      onChange,
      onInput,
      onScaleInput,
      onScaleChange,
      onFocus,
      onBlur,
      onKeyDown,
      onScaleFocus,
      onScaleBlur,
      onScaleKeydown,
      inputId,
      inputAutocomplete,
      inputAutofocus,
      ariaDetailsId,
      className,
      class: classProp,
      id,
      name,
      type = "text",
      autoComplete,
      autoFocus,
      inputMode,
      inputModeType,
      placeholder,
      maxLength,
      minLength,
      min,
      max,
      step,
      style: inputStyle,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...rest
    } = props;

    const generatedId = useId();
    const controlId =
      inputId ?? id ?? `scale-text-field-${generatedId.replace(/[:«»]/g, "")}`;
    const labelId = `${controlId}-label`;
    const helperId = `${controlId}-helper`;

    const isReadOnly = readOnly ?? readonly ?? false;
    const controlled = value !== undefined;
    const [innerValue, setInnerValue] = useState(() => toText(defaultValue));
    const currentValue = controlled ? toText(value) : innerValue;
    const [focused, setFocused] = useState(false);
    const [passwordVisible, setPasswordVisible] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const setRefs = useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) (ref as { current: HTMLInputElement | null }).current = node;
      },
      [ref]
    );

    const resolvedType = password
      ? passwordVisible
        ? "text"
        : "password"
      : type;
    const resolvedAutoComplete = inputAutocomplete ?? autoComplete;
    const resolvedInputMode = inputModeType ?? inputMode;
    const floating =
      (focused && !isReadOnly) ||
      currentValue !== "" ||
      NUMERIC_TYPES.has(resolvedType);

    const showClear = clearable && currentValue !== "" && !disabled && !isReadOnly;
    const showPassword = password && !disabled;
    const rightActionCount =
      (suffix == null ? 0 : 1) + (showClear ? 1 : 0) + (showPassword ? 1 : 0);
    const rightPadding = RIGHT_PADDING[Math.min(rightActionCount, 3)];
    const hasMeta = Boolean(helperText) || counter;

    const describedBy =
      [helperText ? helperId : null, ariaDescribedBy]
        .filter(Boolean)
        .join(" ") || undefined;

    // tailwind-merge treats text-field--* as a text-* utility and would drop
    // all but the last state class, so state classes are appended verbatim.
    const stateClasses = [
      label != null ? "text-field--has-label" : "text-field--no-label",
      hideLabelVisually && "text-field--hide-label",
      invalid && "text-field--invalid",
      disabled && "text-field--disabled",
      isReadOnly && "text-field--readonly",
      transparent && "text-field--transparent",
      variant && `text-field--variant-${variant}`,
      hasMeta && "text-field--has-meta",
      prefix != null && "text-field--has-prefix",
      floating && "text-field--floating",
    ]
      .filter(Boolean)
      .join(" ");

    const rootClasses = `${cn(
      "scale-port",
      "scale-text-field",
      "block",
      "w-full",
      className,
      classProp
    )} ${stateClasses}`.trim();

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      const next = event.currentTarget.value;
      if (!controlled) setInnerValue(next);
      onChange?.(next, event);
      onScaleChange?.(changeEvent(next, name));
      onInput?.(event);
      onScaleInput?.(event);
    };

    const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
      setFocused(true);
      onFocus?.(event);
      onScaleFocus?.(event);
    };

    const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
      setFocused(false);
      onBlur?.(event);
      onScaleBlur?.(event);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      onScaleKeydown?.(event);
    };

    const handleClear = () => {
      const input = inputRef.current;
      if (!input) return;
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value"
      )?.set;
      setter?.call(input, "");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.focus();
    };

    return (
      <div className={rootClasses}>
        <div className="text-field">
          {label != null ? (
            <label id={labelId} htmlFor={controlId} className="text-field__label">
              {label}
            </label>
          ) : null}

          <input
            {...rest}
            ref={setRefs}
            id={controlId}
            name={name}
            type={resolvedType}
            className="text-field__control"
            value={currentValue}
            placeholder={isReadOnly ? undefined : placeholder}
            disabled={disabled}
            readOnly={isReadOnly}
            required={required}
            maxLength={maxLength}
            minLength={minLength}
            min={min}
            max={max}
            step={step ?? (NUMERIC_TYPES.has(resolvedType) ? "1" : undefined)}
            autoComplete={resolvedAutoComplete}
            autoFocus={autoFocus ?? inputAutofocus}
            inputMode={resolvedInputMode}
            aria-labelledby={label != null ? labelId : undefined}
            aria-describedby={describedBy}
            aria-details={ariaDetailsId}
            aria-invalid={invalid ? true : ariaInvalid}
            aria-required={required || undefined}
            style={{
              ...inputStyle,
              paddingLeft: prefix != null ? 52 : undefined,
              paddingRight: rightPadding,
            }}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
          />

          {prefix != null ? (
            <span className="text-field__prefix" aria-hidden="true">
              {prefix}
            </span>
          ) : null}

          {suffix != null || showClear || showPassword ? (
            <div className="text-field__actions">
              {suffix != null ? (
                <span className="text-field__suffix">{suffix}</span>
              ) : null}

              {showClear ? (
                <button
                  type="button"
                  className="text-field__action"
                  aria-label="Clear"
                  title="Clear"
                  onClick={handleClear}
                >
                  <ScaleIcon name="action-close" size={16} decorative />
                </button>
              ) : null}

              {showPassword ? (
                <button
                  type="button"
                  className="text-field__action"
                  aria-label={passwordVisible ? "Hide password" : "Show password"}
                  aria-pressed={passwordVisible}
                  title={passwordVisible ? "Hide password" : "Show password"}
                  onClick={() => setPasswordVisible((visible) => !visible)}
                >
                  <ScaleIcon name="action-hide-password" size={20} decorative />
                </button>
              ) : null}
            </div>
          ) : null}

          {hasMeta ? (
            <div
              className="text-field__meta"
              aria-live="polite"
              aria-relevant="additions removals"
            >
              {helperText ? (
                <div id={helperId} className="text-field__helper">
                  <ScaleHelperText
                    variant={invalid ? "danger" : variant ?? "informational"}
                    helperText={helperText}
                  />
                </div>
              ) : null}

              {counter ? (
                <div className="text-field__counter">
                  {currentValue.length}
                  {maxLength != null ? ` / ${maxLength}` : ""}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    );
  }
);

ScaleTextField.displayName = "ScaleTextField";
