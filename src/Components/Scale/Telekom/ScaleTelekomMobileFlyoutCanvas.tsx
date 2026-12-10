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

import {
  forwardRef,
  isValidElement,
  useEffect,
  useRef,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "../shared/cn";
import { ScaleIcon } from "../icons";
import { useScaleTelekomFlyout } from "./context";

export interface ScaleTelekomMobileFlyoutCanvasProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onClose" | "title"> {
  appName?: string;
  appNameLink?: string;
  appNameClick?: () => void;
  closeButtonLabel?: string;
  closeButtonTitle?: string;
  onClose?: () => void;
  /**
   * Modal semantics: move focus into the panel and lock page scrolling while it
   * is open. Off by default, because the Telekom mobile menu is a plain drawer:
   * the trigger keeps the focus and the page behind stays scrollable.
   */
  modal?: boolean;
  children?: ReactNode;
}

const REGIONS = {
  before: "mobile-before-main-nav",
  main: "mobile-main-nav",
  after: "mobile-after-main-nav",
  metaExternal: "mobile-meta-nav-external",
  meta: "mobile-meta-nav",
  lang: "mobile-lang-switcher",
  bottom: "mobile-bottom",
} as const;

function slotOf(node: ReactNode): string | undefined {
  if (!isValidElement(node)) return undefined;
  const slot = (node.props as { slot?: unknown }).slot;
  return typeof slot === "string" ? slot : undefined;
}

/**
 * Port of `scale-telekom-mobile-flyout-canvas` (telekom/scale, MPL-2.0).
 *
 * The web component arranged six named slots in a fixed order around the app
 * name and a close button. The port reads the same `slot` names from its
 * children, and places children without a slot into the main navigation region.
 */
export const ScaleTelekomMobileFlyoutCanvas = forwardRef<
  HTMLDivElement,
  ScaleTelekomMobileFlyoutCanvasProps
>(function ScaleTelekomMobileFlyoutCanvas(
  {
    appName,
    appNameLink,
    appNameClick,
    closeButtonLabel = "Close",
    closeButtonTitle,
    onClose,
    modal = false,
    className,
    children,
    ...rest
  },
  ref
) {
  const flyout = useScaleTelekomFlyout();
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!flyout || !modal) return;
    const node = rootRef.current;
    node?.focus({ preventScroll: true });
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [flyout, modal]);

  const nodes = Array.isArray(children) ? children : [children];
  const rows: ReactNode[] = [];
  const regions: Record<string, ReactNode[]> = {};
  for (const node of nodes) {
    const slot = slotOf(node);
    if (slot === "row") {
      rows.push(node);
      continue;
    }
    const region = slot ?? REGIONS.main;
    (regions[region] ??= []).push(node);
  }
  const group = (name: string) =>
    regions[name]?.map((node, index) => (
      <div key={index} className="contents">
        {node}
      </div>
    ));

  const close = () => {
    onClose?.();
    flyout?.close({ returnFocus: true });
  };

  const heading = regions.heading?.length ? (
    group("heading")
  ) : (
    <h2
      data-part="heading"
      className={cn(
        "m-0 text-[length:var(--font-size-app-name,1rem)]",
        "font-[var(--font-weight-app-name,800)]",
        "leading-[var(--line-height-app-name,1.25)]",
        "tracking-[0.02em] text-[color:var(--telekom-color-text-and-icon-primary-standard)]",
        "[&_a]:text-inherit [&_a]:no-underline",
        "[&_a:hover]:text-[color:var(--telekom-color-text-and-icon-primary-hovered)]",
        "[&_a:active]:text-[color:var(--telekom-color-text-and-icon-primary-pressed)]"
      )}
    >
      {appNameClick ? (
        <button
          type="button"
          onClick={appNameClick}
          className="cursor-pointer border-0 bg-transparent p-0 font-[inherit] text-[inherit]"
        >
          {appName}
        </button>
      ) : appNameLink ? (
        <a href={appNameLink}>{appName}</a>
      ) : (
        appName
      )}
    </h2>
  );

  return (
    <div
      ref={(node) => {
        rootRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      tabIndex={modal ? -1 : undefined}
      className={cn(
        "scale-port",
        "scale-telekom-mobile-flyout-canvas",
        "outline-none",
        "block h-full overflow-y-auto",
        "bg-[var(--telekom-color-background-surface)]",
        className
      )}
      {...rest}
    >
      <div
        data-part="base"
        className={cn(
          "relative mx-auto flex max-w-[572px] flex-col justify-center",
          "pt-[var(--telekom-spacing-composition-space-07)]",
          "px-[var(--telekom-spacing-composition-space-06)]",
          "pb-[var(--telekom-spacing-composition-space-14)]"
        )}
      >
        <div
          data-part="header"
          className="flex items-start justify-between"
        >
          {heading}
          <button
            type="button"
            data-part="close-button"
            title={closeButtonTitle}
            aria-label={closeButtonLabel}
            onClick={close}
            className={cn(
              "absolute right-[var(--telekom-spacing-composition-space-06)]",
              "cursor-pointer border-0 bg-transparent p-0",
              "text-[color:var(--telekom-color-text-and-icon-standard)]",
              "hover:text-[color:var(--telekom-color-text-and-icon-primary-hovered)]",
              "active:text-[color:var(--telekom-color-text-and-icon-primary-pressed)]",
              "focus-visible:outline-[length:var(--telekom-line-weight-highlight)]",
              "focus-visible:outline-[color:var(--telekom-color-functional-focus-standard)]",
              "focus-visible:outline-offset-1"
            )}
          >
            {group("close-icon") ?? (
              <ScaleIcon name="action-close" size={20} decorative />
            )}
          </button>
        </div>
        <div
          data-part="body"
          className="mt-[var(--telekom-spacing-composition-space-08)]"
        >
          {rows.length > 0 ? (
            group("row")
          ) : (
            <>
              {group(REGIONS.before)}
              {group(REGIONS.main)}
              {group(REGIONS.after)}
              <div data-part="meta">
                <div>
                  {group(REGIONS.metaExternal)}
                  {group(REGIONS.meta)}
                </div>
                <div>{group(REGIONS.lang)}</div>
              </div>
              {group(REGIONS.bottom)}
            </>
          )}
        </div>
      </div>
    </div>
  );
});
