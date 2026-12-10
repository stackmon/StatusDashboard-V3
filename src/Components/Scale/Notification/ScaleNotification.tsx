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

import "./ScaleNotification.css";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type AnimationEvent,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "../shared/cn";
import { ScaleIcon, type ScaleIconName } from "../icons";

export type ScaleNotificationVariant =
  | "informational"
  | "success"
  | "warning"
  | "danger";

export type ScaleNotificationType = "inline" | "banner" | "toast";

/** The three ways a notification can be asked to close. */
export type ScaleNotificationCloseTrigger =
  | "CLOSE_BUTTON"
  | "ATTRIBUTE"
  | "TIMEOUT";

/** Detail handed to `onBeforeClose`; `preventDefault()` keeps it open. */
export interface ScaleNotificationBeforeCloseEvent {
  trigger: ScaleNotificationCloseTrigger;
  preventDefault: () => void;
}

/** The imperative surface the dashboard's notification wrapper calls. */
export interface ScaleNotificationHandle {
  open: () => void;
  close: () => void;
}

/** Upstream maps each variant onto one icon of the Scale icon set. */
const ICON_BY_VARIANT: Record<ScaleNotificationVariant, ScaleIconName> = {
  informational: "alert-information",
  warning: "alert-warning",
  success: "action-success",
  danger: "alert-error",
};

export interface ScaleNotificationProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onClose"> {
  /** Heading line. Strings also feed the heading's `aria-label`. */
  heading?: ReactNode;
  /** Word prepended to the heading for assistive technology. */
  ariaHeading?: string;
  /** `aria-level` of the heading. */
  headingLevel?: number;
  /** Layout: inline in the page flow, a banner strip, or a 25rem toast. */
  type?: ScaleNotificationType;
  variant?: ScaleNotificationVariant;
  /** Controlled visibility. */
  opened?: boolean;
  /** Initial visibility when `opened` is not controlled. */
  defaultOpened?: boolean;
  /** Render the close button. */
  dismissible?: boolean;
  /** Milliseconds until the notification closes itself. */
  delay?: number;
  /** `role` of the notification surface. */
  innerRole?: "alert" | "status";
  /** Explicit `aria-live`. `polite` upgrades the role to `status`, as upstream did. */
  innerAriaLive?: "polite" | "assertive" | "off";
  closeButtonLabel?: string;
  closeButtonTitle?: string;
  /** Escape hatch kept from upstream: raw CSS injected next to the notification. */
  styles?: string;
  /** Alias for `className`, so the ported pages can keep writing `class`. */
  class?: string;
  onOpen?: () => void;
  onClose?: () => void;
  /** Fires after the enter/leave animation settled. */
  onOpenChange?: (open: boolean) => void;
  /** Fires on every close attempt, before the leave animation. */
  onBeforeClose?: (event: ScaleNotificationBeforeCloseEvent) => void;
  children?: ReactNode;
}

/**
 * Port of scale-notification (telekom/scale, MPL-2.0).
 *
 * The web component was a shadow root with `:host { display: contents }`, an
 * icon column, a body and an absolutely positioned ghost close button. The port
 * keeps both layers: the `.scale-notification` host and the `.base` surface
 * inside it, animated by the same `toggle` keyframes.
 */
export const ScaleNotification = forwardRef<
  ScaleNotificationHandle,
  ScaleNotificationProps
>(function ScaleNotification(
  {
    heading,
    ariaHeading = "Information",
    headingLevel = 2,
    type = "inline",
    variant = "informational",
    opened,
    defaultOpened = false,
    dismissible = false,
    delay,
    innerRole = "alert",
    innerAriaLive,
    closeButtonLabel = "Close",
    closeButtonTitle = "Close",
    styles,
    className,
    class: classProp,
    children,
    onOpen,
    onClose,
    onOpenChange,
    onBeforeClose,
    ...rest
  },
  ref
) {
  // An imperative open()/close() wins until the `opened` prop changes again;
  // that is what lets the dashboard wrapper pass `opened` *and* call open().
  const [override, setOverride] = useState<boolean | undefined>(undefined);
  const wantOpen = override ?? opened ?? defaultOpened;

  // `mounted` is what display:flex follows, so the leave animation can finish
  // before the surface is removed from the layout.
  const [mounted, setMounted] = useState(wantOpen);
  const [phase, setPhase] = useState<"in" | "out" | null>(null);
  const previousOpen = useRef(wantOpen);

  useEffect(() => {
    setOverride(undefined);
  }, [opened]);

  useEffect(() => {
    if (wantOpen === previousOpen.current) return;
    previousOpen.current = wantOpen;

    if (wantOpen) {
      setMounted(true);
      setPhase("in");
    } else {
      setPhase("out");
    }
  }, [wantOpen]);

  const requestClose = useCallback(
    (trigger: ScaleNotificationCloseTrigger) => {
      let prevented = false;
      onBeforeClose?.({
        trigger,
        preventDefault: () => {
          prevented = true;
        },
      });
      if (prevented) return;
      setOverride(false);
    },
    [onBeforeClose]
  );

  useImperativeHandle(
    ref,
    () => ({
      open: () => setOverride(true),
      close: () => requestClose("ATTRIBUTE"),
    }),
    [requestClose]
  );

  // The timer must not depend on the identity of the close handler: a parent
  // that re-renders on every live update would otherwise re-arm it forever and
  // the notification would never dismiss itself. The ref keeps the latest
  // handler while the effect only reacts to open state and delay.
  const closeRef = useRef(requestClose);
  useEffect(() => {
    closeRef.current = requestClose;
  }, [requestClose]);

  // The auto-dismiss timer restarts on every open, which the upstream
  // implementation only did by accident (it never cleared the old timeout).
  useEffect(() => {
    if (!wantOpen || !mounted) return;
    if (delay === undefined || delay === null || delay <= 0) return;

    const id = window.setTimeout(() => closeRef.current("TIMEOUT"), delay);
    return () => window.clearTimeout(id);
  }, [wantOpen, mounted, delay]);

  const handleAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.animationName !== "scale-notification-toggle") return;

    if (phase === "in") {
      setPhase(null);
      onOpen?.();
      onOpenChange?.(true);
    } else if (phase === "out") {
      setPhase(null);
      setMounted(false);
      onClose?.();
      onOpenChange?.(false);
    }
  };

  // Upstream turned a polite live region into role="status" as well.
  const resolvedRole = innerAriaLive === "polite" ? "status" : innerRole;
  const headingLabel =
    typeof heading === "string" && heading.length > 0
      ? `${ariaHeading} ${heading}`
      : ariaHeading;

  return (
    <div
      className={cn("scale-port", "scale-notification", className, classProp)}
      {...rest}
    >
      {styles ? <style>{styles}</style> : null}

      <div
        className="scale-notification__base"
        data-type={type}
        data-variant={variant}
        data-open={mounted ? "" : undefined}
        data-animation={phase ?? undefined}
        role={resolvedRole}
        aria-live={innerAriaLive}
        onAnimationEnd={handleAnimationEnd}
      >
        <div className="scale-notification__icon" aria-hidden="true">
          <ScaleIcon
            name={ICON_BY_VARIANT[variant]}
            size={20}
            selected={type === "toast"}
            decorative
          />
        </div>

        <div className="scale-notification__body">
          <div
            className="scale-notification__heading"
            role="heading"
            aria-level={headingLevel}
            aria-label={headingLabel}
          >
            {typeof heading === "string" ? (
              heading ? <span>{heading}</span> : null
            ) : (
              heading
            )}
          </div>

          {children ? (
            <div className="scale-notification__text">{children}</div>
          ) : null}
        </div>

        {dismissible ? (
          <button
            type="button"
            className="scale-notification__close"
            aria-label={closeButtonLabel}
            title={closeButtonTitle}
            onClick={() => requestClose("CLOSE_BUTTON")}
          >
            <ScaleIcon name="action-circle-close" size={20} decorative />
          </button>
        ) : null}
      </div>
    </div>
  );
});

ScaleNotification.displayName = "ScaleNotification";
