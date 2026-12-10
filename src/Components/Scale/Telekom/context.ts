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

import { createContext, useContext } from "react";

/** The five regions a Telekom navigation can live in (upstream `variant`). */
export type ScaleTelekomNavVariant =
  | "meta-nav-external"
  | "meta-nav"
  | "lang-switcher"
  | "main-nav"
  | "functions";

export type ScaleTelekomNavAlignment = "left" | "center" | "right";

export interface ScaleTelekomNavListContextValue {
  variant: ScaleTelekomNavVariant;
  alignment: ScaleTelekomNavAlignment;
  /** Mirrors the list `role`; an item inside `role="menu"` becomes a menuitem. */
  role: string | null;
}

/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export const ScaleTelekomNavListContext =
  createContext<ScaleTelekomNavListContextValue | null>(null);

/**
 * Reads the surrounding nav list; `null` outside of one.
 *
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export function useScaleTelekomNavList() {
  return useContext(ScaleTelekomNavListContext);
}

export interface ScaleTelekomFlyoutContextValue {
  /** Whether the flyout panel is open. */
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Closes the flyout, optionally handing focus back to the trigger. */
  close: (options?: { returnFocus?: boolean }) => void;
}

/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export const ScaleTelekomFlyoutContext =
  createContext<ScaleTelekomFlyoutContextValue | null>(null);

/**
 * Reads the surrounding flyout; `null` when a canvas is used outside one.
 *
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export function useScaleTelekomFlyout() {
  return useContext(ScaleTelekomFlyoutContext);
}

export interface ScaleTelekomMobileMenuContextValue {
  /** The level the drawer is currently showing; 0 is the root. */
  currentLevel: number;
  activeId: string | null;
  openIds: readonly string[];
  /** Expands one item, which moves the drawer to the next level. */
  openItem: (id: string) => void;
  /** Marks one item as the current page. */
  activate: (id: string) => void;
  /** Returns from a nested level to the one above. */
  back: () => void;
  /** Closes the drawer that hosts the list. */
  closeFlyout: () => void;
}

/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export const ScaleTelekomMobileMenuContext =
  createContext<ScaleTelekomMobileMenuContextValue | null>(null);

/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export function useScaleTelekomMobileMenu() {
  return useContext(ScaleTelekomMobileMenuContext);
}

/**
 * Nesting depth of a mobile menu item, 0 for the root level.
 *
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export const ScaleTelekomMobileDepthContext = createContext(0);
