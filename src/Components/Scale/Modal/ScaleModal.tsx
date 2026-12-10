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

import "./ScaleModal.css";
import * as Dialog from "@radix-ui/react-dialog";
import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { ScaleIcon } from "../icons";
import { cn } from "../shared/cn";

export type ScaleModalSize = "small" | "default" | "large";
export type ScaleModalAlignActions = "left" | "right";
export type ScaleModalCloseTrigger =
  | "CLOSE_BUTTON"
  | "ESCAPE_KEY"
  | "BACKDROP";

/** Passed to onBeforeClose / onScaleBeforeClose; call preventDefault() to veto. */
export interface ScaleModalBeforeCloseEvent {
  trigger: ScaleModalCloseTrigger;
  readonly defaultPrevented: boolean;
  preventDefault(): void;
}

export interface ScaleModalProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "onClose"> {
  heading?: ReactNode;
  opened?: boolean;
  defaultOpened?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Fired after the close animation when the dialog really closed. */
  onClose?: () => void;
  onBeforeClose?: (event: ScaleModalBeforeCloseEvent) => void;
  onScaleBeforeClose?: (event: ScaleModalBeforeCloseEvent) => void;
  onScaleClose?: () => void;
  onScaleOpen?: () => void;
  omitCloseButton?: boolean;
  size?: ScaleModalSize;
  alignActions?: ScaleModalAlignActions;
  /** Animation duration in milliseconds. */
  duration?: number;
  closeButtonLabel?: string;
  closeButtonTitle?: string;
  /** Replaces the default action-circle-close icon. */
  closeIcon?: ReactNode;
  /** Rendered in the fixed footer; form buttons can also live in children. */
  actions?: ReactNode;
  overlayClassName?: string;
  /** Alias for className, kept for the web-component wrapper compatibility. */
  class?: string;
  className?: string;
  children?: ReactNode;
}

/**
 * Port of scale-modal (telekom/scale, MPL-2.0) on top of Radix Dialog.
 *
 * The root layer is Dialog.Overlay (fixed, backdrop, flex centring); the
 * content layer is .modal__window, which is where className/class land so the
 * blueprint's class="absolute" keeps working (it is a flex/absolute child, so
 * its static position stays centred). Radix provides the focus trap, Escape
 * handling and body scroll lock; every dismissal is routed through
 * onBeforeClose so callers can veto it.
 */
/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export const ScaleModal = forwardRef<HTMLDivElement, ScaleModalProps>(
  function ScaleModal(props, ref) {
    const {
      heading,
      opened,
      defaultOpened = false,
      onOpenChange,
      onClose,
      onBeforeClose,
      onScaleBeforeClose,
      onScaleClose,
      onScaleOpen,
      omitCloseButton = false,
      size = "default",
      alignActions = "right",
      duration = 200,
      closeButtonLabel = "Close",
      closeButtonTitle = "Close",
      closeIcon,
      actions,
      overlayClassName,
      className,
      class: classProp,
      children,
      style,
      ...rest
    } = props;

    const [innerOpen, setInnerOpen] = useState(Boolean(defaultOpened));
    const isOpen = opened ?? innerOpen;
    const resolvedDuration = Math.max(0, duration);
    const previousOpen = useRef(isOpen);
    const callbacks = useRef({ onClose, onScaleClose, onScaleOpen });
    callbacks.current = { onClose, onScaleClose, onScaleOpen };

    const [bodyWrapper, setBodyWrapper] = useState<HTMLDivElement | null>(null);
    const bodyRef = useRef<HTMLDivElement>(null);
    const [hasScroll, setHasScroll] = useState(false);

    useEffect(() => {
      const wasOpen = previousOpen.current;
      previousOpen.current = isOpen;

      if (!wasOpen && isOpen) {
        callbacks.current.onScaleOpen?.();
        return;
      }

      if (wasOpen && !isOpen) {
        const timer = window.setTimeout(() => {
          callbacks.current.onScaleClose?.();
          callbacks.current.onClose?.();
        }, resolvedDuration);
        return () => window.clearTimeout(timer);
      }
    }, [isOpen, resolvedDuration]);

    useEffect(() => {
      if (!isOpen || !bodyWrapper) {
        setHasScroll(false);
        return;
      }

      const body = bodyRef.current;

      const measure = () => {
        setHasScroll(bodyWrapper.scrollHeight > bodyWrapper.clientHeight + 1);
      };

      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(bodyWrapper);
      if (body) observer.observe(body);
      window.addEventListener("resize", measure);

      return () => {
        observer.disconnect();
        window.removeEventListener("resize", measure);
      };
    }, [isOpen, bodyWrapper]);

    const attemptClose = useCallback(
      (trigger: ScaleModalCloseTrigger) => {
        let prevented = false;
        const event: ScaleModalBeforeCloseEvent = {
          trigger,
          get defaultPrevented() {
            return prevented;
          },
          preventDefault() {
            prevented = true;
          },
        };

        onBeforeClose?.(event);
        onScaleBeforeClose?.(event);
        if (prevented) return;

        if (opened === undefined) setInnerOpen(false);
        onOpenChange?.(false);
      },
      [onBeforeClose, onScaleBeforeClose, onOpenChange, opened]
    );

    const overlayStyle = {
      "--scale-modal-duration": `${resolvedDuration}ms`,
    } as CSSProperties;

    return (
      <Dialog.Root
        open={isOpen}
        onOpenChange={(next) => {
          if (next) {
            if (opened === undefined) setInnerOpen(true);
            onOpenChange?.(true);
            return;
          }
          attemptClose("BACKDROP");
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay
            className={cn(
              "scale-port",
              "scale-modal",
              "fixed",
              "inset-0",
              "z-[100]",
              "flex",
              "items-center",
              "justify-center",
              "p-4",
              overlayClassName
            )}
            style={overlayStyle}
          >
            <div className="modal relative flex h-full w-full items-center justify-center">
              <Dialog.Content
                {...rest}
                ref={ref}
                aria-modal="true"
                className={cn(
                  "modal__window",
                  "relative",
                  "flex",
                  "w-full",
                  "flex-col",
                  "overflow-hidden",
                  "rounded-[var(--telekom-radius-large)]",
                  "bg-[var(--telekom-color-background-surface)]",
                  "text-[color:var(--telekom-color-text-and-icon-standard)]",
                  "shadow-[var(--telekom-shadow-top)]",
                  "outline-none",
                  `modal__window--size-${size}`,
                  className,
                  classProp
                )}
                style={style}
                onEscapeKeyDown={(event) => {
                  event.preventDefault();
                  attemptClose("ESCAPE_KEY");
                }}
                onPointerDownOutside={(event) => {
                  event.preventDefault();
                  attemptClose("BACKDROP");
                }}
              >
                <div
                  className={cn(
                    "modal__header",
                    "mx-6",
                    "flex",
                    "shrink-0",
                    "items-start",
                    "justify-between",
                    "py-6",
                    hasScroll && "modal__header--scrolled"
                  )}
                >
                  <Dialog.Title
                    className={cn(
                      "modal__heading",
                      heading == null && "sr-only"
                    )}
                  >
                    {heading ?? "Dialog"}
                  </Dialog.Title>

                  {!omitCloseButton ? (
                    <button
                      type="button"
                      className="-mr-2 -mt-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--telekom-radius-standard)] text-[color:var(--telekom-color-text-and-icon-standard)] transition-colors hover:text-[color:var(--telekom-color-primary-hovered)] active:text-[color:var(--telekom-color-primary-pressed)] focus:outline-none focus:shadow-[0_0_0_2px_var(--telekom-color-functional-focus-standard)]"
                      aria-label={closeButtonLabel}
                      title={closeButtonTitle}
                      onClick={() => attemptClose("CLOSE_BUTTON")}
                    >
                      {closeIcon ?? (
                        <ScaleIcon
                          name="action-circle-close"
                          size={24}
                          decorative
                        />
                      )}
                    </button>
                  ) : null}
                </div>

                <div
                  ref={setBodyWrapper}
                  className={cn(
                    "modal__body-wrapper",
                    "min-h-0",
                    "flex-1",
                    "overflow-y-auto",
                    "px-6",
                    !actions && !hasScroll && "pb-6"
                  )}
                >
                  <div
                    ref={bodyRef}
                    className={cn(
                      "modal__body",
                      hasScroll && "my-6"
                    )}
                  >
                    {children}
                  </div>
                </div>

                {actions != null ? (
                  <div
                    className={cn(
                      "modal__actions",
                      "flex",
                      "shrink-0",
                      "items-center",
                      "gap-x-2",
                      "px-6",
                      "pb-6",
                      "pt-4",
                      alignActions === "left"
                        ? "justify-start"
                        : "justify-end",
                      hasScroll && "modal__actions--scrolled"
                    )}
                  >
                    {actions}
                  </div>
                ) : null}
              </Dialog.Content>
            </div>
          </Dialog.Overlay>
        </Dialog.Portal>
      </Dialog.Root>
    );
  }
);

ScaleModal.displayName = "ScaleModal";
