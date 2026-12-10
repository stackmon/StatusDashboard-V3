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

import "./ScaleTelekomFooterContent.css";
import {
  Children,
  forwardRef,
  isValidElement,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "../shared/cn";
import { TelekomLogo } from "../Telekom/TelekomLogo";

export interface ScaleTelekomFooterContentProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  logoHref?: string;
  logoTitle?: string;
  logoHideTitle?: boolean;
  /** Replaces the Telekom mark. */
  logo?: ReactNode;
  /** Copyright line; children with `slot="notice"` land here as well. */
  notice?: ReactNode;
  /** Legal links; children with `slot="navigation"` land here as well. */
  navigation?: ReactNode;
  extendedNavigation?: ReactNode;
  children?: ReactNode;
}

function slotName(node: ReactNode): string | undefined {
  if (!isValidElement(node)) return undefined;
  const slot = (node.props as { slot?: unknown }).slot;
  return typeof slot === "string" ? slot : undefined;
}

/**
 * Port of `scale-telekom-footer-content` (telekom/scale, MPL-2.0).
 *
 * The web component slotted the notice and the legal navigation into fixed
 * regions and sized the logo through a five-breakpoint variable matrix. The
 * port reads the same `slot` names from its children.
 */
/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export const ScaleTelekomFooterContent = forwardRef<
  HTMLDivElement,
  ScaleTelekomFooterContentProps
>(function ScaleTelekomFooterContent(
  {
    logoHref,
    logoTitle = "Telekom Logo",
    logoHideTitle = false,
    logo,
    notice,
    navigation,
    extendedNavigation,
    className,
    children,
    ...rest
  },
  ref
) {
  const nodes = Children.toArray(children);
  const pick = (name: string) =>
    nodes.filter((node) => slotName(node) === name);
  const unslotted = nodes.filter((node) => slotName(node) === undefined);

  const noticeNodes =
    notice !== undefined ? Children.toArray(notice) : pick("notice");
  const navigationNodes =
    navigation !== undefined
      ? Children.toArray(navigation)
      : pick("navigation").length > 0
        ? pick("navigation")
        : unslotted;
  const extendedNodes =
    extendedNavigation !== undefined
      ? Children.toArray(extendedNavigation)
      : pick("extended-navigation");

  return (
    <div
      ref={ref}
      className={cn(
        "scale-port",
        "scale-telekom-footer-content",
        className
      )}
      {...rest}
    >
      <footer
        className={cn(
          "flex w-full flex-col items-center justify-center",
          "bg-[var(--background-footer)]",
          "pb-[var(--_nav-items-bottom-margin)]"
        )}
      >
        {extendedNodes.length > 0 && extendedNodes}
        <div
          data-part="base"
          className={cn(
            "relative flex h-full flex-1 flex-col",
            "w-full max-w-[var(--_max-width-container)]",
            "px-[var(--_spacing-x-container)]"
          )}
        >
          <div
            data-part="logo"
            className={cn(
              "h-full w-full items-center justify-center",
              "[display:var(--_display-logo)]",
              "mt-[var(--_logo-top-margin)] mb-[var(--_logo-bottom-margin)]",
              "[--_logo-size:var(--telekom-spacing-composition-space-11)]",
              "min-[1040px]:[--_logo-size:var(--telekom-spacing-composition-space-13)]",
              "min-[1296px]:[--_logo-size:var(--telekom-spacing-composition-space-14)]",
              "min-[1680px]:[--_logo-size:var(--telekom-spacing-composition-space-16)]"
            )}
          >
            {logo ?? (
              <TelekomLogo
                variant="white"
                transparent
                href={logoHref}
                logoTitle={logoHideTitle ? undefined : logoTitle}
                logoHideTitle={logoHideTitle}
                focusable={Boolean(logoHref)}
              />
            )}
          </div>
          <div
            data-part="body"
            className={cn(
              "m-0 flex w-full flex-col",
              "p-[var(--_navigation-container-padding)]",
              "min-[1040px]:flex-row"
            )}
          >
            <div
              data-part="notice"
              className={cn(
                "flex flex-[1_0_auto]",
                "text-[length:var(--_font-size)] text-[color:var(--_font-color)]",
                "leading-[var(--telekom-typography-line-spacing-standard)]",
                "mb-[var(--telekom-spacing-composition-space-07)]",
                "me-[var(--telekom-spacing-composition-space-07)]",
                "min-[640px]:mb-[var(--telekom-spacing-composition-space-04)]",
                "min-[1040px]:mb-0"
              )}
            >
              {noticeNodes}
            </div>
            <div data-part="navigation">
              {navigationNodes}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
});
