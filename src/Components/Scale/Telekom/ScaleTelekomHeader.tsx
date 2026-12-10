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

import "./ScaleTelekomHeader.css";
import {
  Children,
  forwardRef,
  isValidElement,
  useEffect,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "../shared/cn";
import { TelekomLogo } from "./TelekomLogo";

export type ScaleTelekomHeaderType = "slim" | "subtle" | "standard" | "";

export interface ScaleTelekomHeaderProps
  extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Product name shown next to the logo. */
  appName?: string;
  appNameLink?: string;
  /** Alias of `appNameLink`, kept for the earlier port. */
  appNameHref?: string;
  appNameClick?: () => void;
  logoHref?: string;
  logoTitle?: string;
  logoHideTitle?: boolean;
  type?: ScaleTelekomHeaderType;
  /** Replaces the default Telekom mark. */
  logo?: ReactNode;
  /** Main navigation; children with `slot="main-nav"` land here as well. */
  mainNav?: ReactNode;
  /** Right hand side of the bottom bar. */
  functions?: ReactNode;
  metaNav?: ReactNode;
  metaNavExternal?: ReactNode;
  langSwitcher?: ReactNode;
  /** Pins the bar to the top of the viewport (the web component always did). */
  sticky?: boolean;
  /** Controlled "page is scrolled" state. */
  scrolled?: boolean;
  defaultScrolled?: boolean;
  onScrolledChange?: (scrolled: boolean) => void;
  metaNavAriaLabel?: string;
  metaNavExternalAriaLabel?: string;
  langSwitcherAriaLabel?: string;
  mainNavAriaLabel?: string;
  children?: ReactNode;
}

const SCROLL_THRESHOLD = 48;

/** Reads the web component's `slot` attribute from a child element. */
function slotName(node: ReactNode): string | undefined {
  if (!isValidElement(node)) return undefined;
  const slot = (node.props as { slot?: unknown }).slot;
  return typeof slot === "string" ? slot : undefined;
}

/**
 * Port of `scale-telekom-header` (telekom/scale, MPL-2.0).
 *
 * The web component relied on six named slots and on a document scroll
 * listener that flipped a `scrolled` attribute. The port accepts the same
 * regions as props, still reads `slot` from its children so the blueprint's
 * markup keeps working, and exposes the scroll state as a controlled prop.
 */
export const ScaleTelekomHeader = forwardRef<HTMLDivElement, ScaleTelekomHeaderProps>(
  function ScaleTelekomHeader(
    {
      appName,
      appNameLink,
      appNameHref,
      appNameClick,
      logoHref,
      logoTitle,
      logoHideTitle,
      type = "",
      logo,
      mainNav,
      functions,
      metaNav,
      metaNavExternal,
      langSwitcher,
      sticky = true,
      scrolled: scrolledProp,
      defaultScrolled = false,
      onScrolledChange,
      metaNavAriaLabel = "Meta navigation",
      metaNavExternalAriaLabel = "External meta navigation",
      langSwitcherAriaLabel = "Language switcher",
      mainNavAriaLabel = "Main navigation",
      className,
      children,
      ...rest
    },
    ref
  ) {
    const [internalScrolled, setInternalScrolled] = useState(defaultScrolled);
    const resolveLink = appNameLink ?? appNameHref;

    useEffect(() => {
      if (scrolledProp !== undefined || type === "subtle") return;
      const onScroll = () => {
        const next = window.scrollY > SCROLL_THRESHOLD;
        setInternalScrolled(next);
        onScrolledChange?.(next);
      };
      onScroll();
      document.addEventListener("scroll", onScroll, { passive: true });
      return () => document.removeEventListener("scroll", onScroll);
    }, [onScrolledChange, scrolledProp, type]);

    const scrolled = type === "subtle" ? false : (scrolledProp ?? internalScrolled);

    const nodes = Children.toArray(children);
    const pick = (name: string) => nodes.filter((node) => slotName(node) === name);
    const unslotted = nodes.filter((node) => slotName(node) === undefined);
    const join = (...parts: ReactNode[]) =>
      parts.flatMap((part) => (part === undefined ? [] : Children.toArray(part)));

    const resolvedMainNav =
      mainNav !== undefined || pick("main-nav").length > 0
        ? join(mainNav, pick("main-nav"))
        : join(unslotted, pick("main-nav"));
    const resolvedFunctions =
      functions !== undefined
        ? join(functions, pick("functions"))
        : join(pick("functions"));
    const resolvedMetaNav = join(metaNav, pick("meta-nav"));
    const resolvedMetaExternal = join(metaNavExternal, pick("meta-nav-external"));
    const resolvedLangSwitcher = join(langSwitcher, pick("lang-switcher"));
    const resolvedLogo: ReactNode[] =
      logo !== undefined ? Children.toArray(logo) : join(pick("logo"));

    const appNameText = () => {
      if (!appName) return null;
      const classes = cn(
        "text-[length:var(--font-size-app-name)]",
        "font-[var(--font-weight-app-name)]",
        "leading-[var(--line-height-app-name)]",
        "tracking-[0.02em] text-[color:var(--telekom-color-text-and-icon-primary-standard)] no-underline",
        "hover:text-[color:var(--telekom-color-text-and-icon-primary-hovered)]",
        "active:text-[color:var(--telekom-color-text-and-icon-primary-pressed)]"
      );
      return resolveLink ? (
        <a
          data-part="app-name-text"
          href={resolveLink}
          onClick={
            appNameClick
              ? (event) => {
                  event.preventDefault();
                  appNameClick();
                }
              : undefined
          }
          className={classes}
        >
          {appName}
        </a>
      ) : (
        <span data-part="app-name-text" className={classes}>
          {appName}
        </span>
      );
    };

    return (
      <div
        ref={ref}
          data-scrolled={scrolled ? "" : undefined}
        data-app-name={appName ? "" : undefined}
        className={cn("scale-port", "scale-telekom-header", className)}
        {...rest}
      >
        <header
          data-part="base"
          className="h-[var(--_base-height)] w-full [transition:var(--_transition-common-scrolled)]"
        >
          <div
            data-part="fixed-wrapper"
            className={cn(
              "z-[99] h-[var(--_height)] w-full",
              "bg-[var(--_background)] [box-shadow:var(--_shadow)]",
              "[transition:var(--_transition-common-scrolled)]",
              sticky ? "fixed" : "relative"
            )}
          >
            <div
              data-part="container"
              className={cn(
                "relative mx-auto box-content grid",
                "grid-cols-[var(--_grid-template-columns-container)]",
                "gap-x-[var(--_column-gap-container)]",
                "max-w-[var(--_max-width-container)]",
                "px-[var(--_spacing-x-container)]",
                "[transition:var(--_transition-common-scrolled)]"
              )}
            >
              <div
                data-part="app-logo"
                className={cn(
                  "absolute top-0 left-[var(--_left-logo)]",
                  "flex h-[var(--_height)] w-[var(--_height)] items-center justify-center",
                  "bg-[var(--_background-logo)]",
                  "[transition:var(--_transition-common-scrolled)]",
                  // Sizing the mark: the slot is one logo box, the glyph inside
                  // keeps its own inset, mirroring the web component's parts.
                  // Upstream keeps the mark at its intrinsic 32x38 box and
                  // centres it in the magenta slot at every header height.
                  "[--_logo-size:32px]",
                  "[--_logo-svg-size:38px]",
                  "[--_logo-svg-top:0px]"
                )}
              >
                {resolvedLogo.length > 0
                  ? resolvedLogo
                  : (
                    <TelekomLogo
                      variant="white"
                      transparent
                      href={logoHref}
                      logoTitle={logoTitle}
                      logoHideTitle={logoHideTitle}
                      focusable={Boolean(logoHref)}
                    />
                  )}
              </div>

              <div
                data-part="body"
                className={cn(
                  "block flex-1",
                  "[grid-column:var(--_grid-column-body)]",
                  "ms-[var(--_spacing-left-body)]",
                  "[transition:var(--_transition-common-scrolled)]"
                )}
              >
                <div
                  data-part="top-bar"
                  className={cn(
                    "flex w-full items-end",
                    "h-[var(--_height-top-bar)]",
                    "[transition:var(--_transition-common-scrolled)]"
                  )}
                >
                  <div
                    data-part="top-app-name"
                    className={cn(
                      "me-[var(--_spacing-right-top-app-name)]"
                    )}
                  >
                    {appNameText()}
                  </div>
                  <div data-part="top-body" className="inline-flex flex-1">
                    <nav
                      data-part="meta-nav-external"
                      aria-label={metaNavExternalAriaLabel}
                      className="flex-1"
                    >
                      {resolvedMetaExternal}
                    </nav>
                    <nav
                      data-part="meta-nav"
                      aria-label={metaNavAriaLabel}
                      className=""
                    >
                      {resolvedMetaNav}
                    </nav>
                    <nav
                      data-part="lang-switcher"
                      aria-label={langSwitcherAriaLabel}
                      className=""
                    >
                      {resolvedLangSwitcher}
                    </nav>
                  </div>
                </div>

                <div
                  data-part="bottom-bar"
                  className={cn(
                    "flex items-center justify-between",
                    "[transition:var(--_transition-common-scrolled)]"
                  )}
                >
                  <div
                    data-part="bottom-app-name"
                    className={cn(
                      "me-[var(--_spacing-right-bottom-app-name)]"
                    )}
                  >
                    {appNameText()}
                  </div>
                  <div
                    data-part="bottom-body"
                    className={cn(
                      "inline-flex flex-1",
                      "h-[var(--_height-bottom-bar)]",
                      "[justify-content:var(--_justify-content-bottom-body)]",
                      "[transition:var(--_transition-common-scrolled)]"
                    )}
                  >
                    <nav
                      data-part="main-nav"
                      aria-label={mainNavAriaLabel}
                      className={cn(
                        "inline-flex flex-1",
                        "h-[var(--_height-bottom-bar)]",
                        "[justify-content:var(--_justify-content-bottom-body)]",
                        "min-[1040px]:pt-[var(--telekom-spacing-composition-space-06)]",
                        "min-[1296px]:pt-[var(--telekom-spacing-composition-space-07)]",
                        "min-[1680px]:pt-[var(--telekom-spacing-composition-space-10)]",
                        "min-[1680px]:[[data-scrolled]_&]:pt-[var(--telekom-spacing-composition-space-02)]",
                        "[transition:var(--_transition-common-scrolled)]"
                      )}
                    >
                      {resolvedMainNav}
                    </nav>
                    <div
                      data-part="functions"
                      className={cn(
                        "block",
                        "min-[1040px]:pt-[var(--telekom-spacing-composition-space-06)]",
                        "min-[1296px]:pt-[var(--telekom-spacing-composition-space-07)]",
                        "min-[1680px]:pt-[var(--telekom-spacing-composition-space-10)]",
                        "min-[1680px]:[[data-scrolled]_&]:pt-[var(--telekom-spacing-composition-space-02)]"
                      )}
                    >
                      {resolvedFunctions}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>
      </div>
    );
  }
);
