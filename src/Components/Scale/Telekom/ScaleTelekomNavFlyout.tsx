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

import "./ScaleTelekomNavFlyout.css";
import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { cn } from "../shared/cn";
import {
  ScaleTelekomFlyoutContext,
  type ScaleTelekomFlyoutContextValue,
} from "./context";

export interface ScaleTelekomNavFlyoutProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Controlled open state. */
  expanded?: boolean;
  /** Initial open state when uncontrolled. */
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** CSS selector of the trigger inside the parent element; defaults to the previous sibling. */
  triggerSelector?: string;
  /** Full-height canvas without backdrop, used for the mobile navigation. */
  variant?: "mobile";
  /** Opens on pointer over the trigger and closes on pointer out. */
  hover?: boolean;
  /** Element the panel is portalled into; defaults to the document body. */
  portalContainer?: HTMLElement | null;
  children?: ReactNode;
}

const HOVER_CLOSE_DELAY = 150;

/**
 * Port of `scale-telekom-nav-flyout` (telekom/scale, MPL-2.0).
 *
 * The web component rendered an in-flow host with `display: contents` next to
 * the trigger and attached all behaviour manually. The port keeps the invisible
 * in-flow host (it anchors the trigger lookup) and renders the panel through a
 * Radix DropdownMenu portal, which provides outside-click dismissal, escape
 * handling and focus return.
 */
export const ScaleTelekomNavFlyout = forwardRef<
  HTMLSpanElement,
  ScaleTelekomNavFlyoutProps
>(function ScaleTelekomNavFlyout(
  {
    expanded,
    defaultExpanded = false,
    onExpandedChange,
    triggerSelector,
    variant,
    hover = false,
    portalContainer,
    className,
    children,
    ...rest
  },
  forwardedRef
) {
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const [uncontrolled, setUncontrolled] = useState(defaultExpanded);
  const open = expanded ?? uncontrolled;
  const panelId = useId();

  const setOpen = useCallback(
    (next: boolean) => {
      if (expanded === undefined) setUncontrolled(next);
      onExpandedChange?.(next);
    },
    [expanded, onExpandedChange]
  );

  const cancelClose = useCallback(() => {
    if (closeTimer.current !== undefined) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = undefined;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    if (!hover) return;
    cancelClose();
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = undefined;
      setOpen(false);
    }, HOVER_CLOSE_DELAY);
  }, [cancelClose, hover, setOpen]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const parent = host.parentElement;
    const trigger =
      (triggerSelector && parent
        ? parent.querySelector<HTMLElement>(triggerSelector)
        : null) ??
      (host.previousElementSibling as HTMLElement | null);
    triggerRef.current = trigger;
    if (!trigger) return;

    /*
     * The trigger is the previous sibling, which for a wrapped control is the
     * component root rather than the button itself; the disclosure attributes
     * belong on the element the user can focus.
     */
    const control =
      trigger.matches("button, a, [role=button], [tabindex]")
        ? trigger
        : trigger.querySelector<HTMLElement>("button, a, [role=button], [tabindex]");
    const labelled = control ?? trigger;
    labelled.setAttribute("aria-haspopup", "true");
    labelled.setAttribute("aria-expanded", String(open));
    labelled.setAttribute("aria-controls", panelId);

    const onClick = (event: MouseEvent) => {
      // Same guard as upstream: modified clicks keep the browser default.
      if (event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      setOpen(!open);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && open) {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown") {
        event.preventDefault();
        setOpen(true);
      }
    };

    const onMouseEnter = () => {
      cancelClose();
      setOpen(true);
    };

    trigger.addEventListener("click", onClick);
    trigger.addEventListener("keydown", onKeyDown);
    if (hover) trigger.addEventListener("mouseenter", onMouseEnter);
    if (hover) trigger.addEventListener("mouseleave", scheduleClose);

    return () => {
      trigger.removeEventListener("click", onClick);
      trigger.removeEventListener("keydown", onKeyDown);
      trigger.removeEventListener("mouseenter", onMouseEnter);
      trigger.removeEventListener("mouseleave", scheduleClose);
    };
  }, [cancelClose, hover, open, panelId, scheduleClose, setOpen, triggerSelector]);

  useEffect(() => () => cancelClose(), [cancelClose]);

  /*
   * Radix marks the focus-scope callbacks as private in its public types but
   * still forwards them to the menu, so a hover-opened panel keeps the page
   * focus where it is while a click-opened one takes it, as a menu should.
   */
  const focusScopeProps = {
    onOpenAutoFocus: (event: Event) => {
      if (hover) event.preventDefault();
    },
  };

  const close = useCallback(
    (options?: { returnFocus?: boolean }) => {
      setOpen(false);
      if (options?.returnFocus) triggerRef.current?.focus();
    },
    [setOpen]
  );
  const context = useMemo<ScaleTelekomFlyoutContextValue>(
    () => ({ open, setOpen, close }),
    [close, open, setOpen]
  );

  const isMobile = variant === "mobile";

  /*
   * The mobile canvas is a viewport-sized sheet that has to stay inside the
   * header's stacking context: upstream rendered it in place, where its own
   * z-index only ordered it among the bar's children. A portal would escape
   * that context and the fixed bar would cover the sheet's heading, so the
   * mobile variant is rendered in flow and dismisses itself.
   */
  useEffect(() => {
    if (!isMobile || !open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      close({ returnFocus: true });
    };
    const onPointerDown = (event: PointerEvent) => {
      const panel = panelRef.current;
      const trigger = triggerRef.current;
      const target = event.target as Node | null;
      if (!panel || !target) return;
      if (panel.contains(target) || trigger?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [close, isMobile, open, setOpen]);

  /*
   * The sheet hangs directly below its own bar: the header height is read from
   * the element the trigger lives in, because the panel may be portalled out of
   * the header and would not inherit the header height variable there. The value
   * is applied from the panel ref because Radix mounts the content one commit
   * after `open` flips, when an [open] effect would already have run.
   */
  const applyFlyoutTop = useCallback(() => {
    const panel = panelRef.current;
    const header =
      triggerRef.current?.closest<HTMLElement>(".scale-telekom-header");
    if (!panel || !header) return;
    panel.style.setProperty(
      "--_flyout-top",
      Math.round(header.getBoundingClientRect().height) + "px"
    );
  }, []);

  const setPanelNode = useCallback(
    (node: HTMLDivElement | null) => {
      panelRef.current = node;
      if (node) applyFlyoutTop();
    },
    [applyFlyoutTop]
  );

  useEffect(() => {
    if (isMobile || !open) return;
    applyFlyoutTop();
    const header =
      triggerRef.current?.closest<HTMLElement>(".scale-telekom-header");
    if (!header) return;
    const observer = new ResizeObserver(applyFlyoutTop);
    observer.observe(header);
    return () => observer.disconnect();
  }, [applyFlyoutTop, isMobile, open]);


  if (isMobile) {
    /*
     * In the page the drawer is fixed to the viewport, so it covers the bar it
     * belongs to. A consumer that portals it into a sized box (a gallery frame,
     * a preview pane) gets it inset into that box instead: `fixed` would escape
     * the box and lose its containing block there.
     */
    const contained = portalContainer ?? null;
    const panel = (
      <div
        ref={(node) => {
          panelRef.current = node;
        }}
        id={panelId}
        data-scale-flyout=""
        data-variant="mobile"
        className={cn(
          "scale-port scale-telekom-nav-flyout-panel outline-none",
          contained
            ? "absolute inset-0 z-[100] h-full w-full"
            : "fixed top-0 left-0 z-[7] h-[var(--_flyout-height,100vh)] w-[var(--_flyout-width,100vw)]",
          "bg-[var(--telekom-color-background-canvas)]",
          className
        )}
      >
        <ScaleTelekomFlyoutContext.Provider value={context}>
          {children}
        </ScaleTelekomFlyoutContext.Provider>
      </div>
    );

    return (
      <>
        <span
          ref={(node) => {
            hostRef.current = node;
            if (typeof forwardedRef === "function") forwardedRef(node);
            else if (forwardedRef) forwardedRef.current = node;
          }}
          className="scale-port scale-telekom-nav-flyout hidden"
          aria-hidden="true"
        />
        {open && (contained ? createPortal(panel, contained) : panel)}
      </>
    );
  }

  return (
    <DropdownMenu.Root open={open} onOpenChange={setOpen} modal={false}>
      <DropdownMenu.Trigger asChild>
        <span
          ref={(node) => {
            hostRef.current = node;
            if (typeof forwardedRef === "function") forwardedRef(node);
            else if (forwardedRef) forwardedRef.current = node;
          }}
          className="scale-port scale-telekom-nav-flyout hidden"
          aria-hidden="true"
        />
      </DropdownMenu.Trigger>
      <ScaleTelekomFlyoutContext.Provider value={context}>
        <DropdownMenu.Portal container={portalContainer ?? undefined}>
          <DropdownMenu.Content
            ref={setPanelNode}
            id={panelId}
            data-scale-flyout=""
            align="start"
            side="bottom"
            sideOffset={0}
            avoidCollisions={false}
            collisionPadding={0}
            aria-label={rest["aria-label"]}
            className={cn(
              "scale-port scale-telekom-nav-flyout-panel",
              className
            )}
            {...focusScopeProps}
            onCloseAutoFocus={(event) => event.preventDefault()}
            onEscapeKeyDown={() => {
              triggerRef.current?.focus();
            }}
            onInteractOutside={(event) => {
              if (triggerRef.current?.contains(event.target as Node)) {
                event.preventDefault();
              }
            }}
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
          >
            <div
              data-part="backdrop"
              aria-hidden="true"
              className="fixed inset-0 z-[6] bg-[var(--telekom-color-background-backdrop)]"
            />
            <div
              data-part="base"
              className={cn(
                "fixed left-0 z-[7]",
                "w-[var(--_flyout-width,100vw)]",
                "border-t border-[color:var(--telekom-color-ui-faint)]",
                "shadow-none",
                "top-[var(--_flyout-top,var(--scl-telekom-header-height,0px))]",
                "min-h-[25vh]",
                "bg-[var(--telekom-color-background-surface)]"
              )}
            >
              {children}
            </div>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </ScaleTelekomFlyoutContext.Provider>
    </DropdownMenu.Root>
  );
});
