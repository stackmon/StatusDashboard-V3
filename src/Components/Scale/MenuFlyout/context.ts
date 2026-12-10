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

import { createContext } from "react";

/** The six placement names the upstream component exposes. */
export type ScaleMenuFlyoutPlacement =
  | "bottom-right"
  | "bottom-left"
  | "top-right"
  | "top-left"
  | "right"
  | "left";

export interface ScaleMenuFlyoutContextValue {
  placement: ScaleMenuFlyoutPlacement;
  closeOnSelect: boolean;
}

/**
 * Shared by the flyout, its lists and its items. A menu list or item rendered
 * on its own still gets the upstream defaults.
 */
export const ScaleMenuFlyoutContext =
  createContext<ScaleMenuFlyoutContextValue | null>(null);

/** Set by a menu item around its sublist so the list renders SubContent. */
export const ScaleMenuFlyoutSubContext = createContext(false);

export const SCALE_MENU_FLYOUT_LIST = "__scaleMenuFlyoutList";

export type ScaleMenuFlyoutListMarker = {
  __scaleMenuFlyoutList?: boolean;
};

/**
 * Upstream names the placement after the direction the panel grows, not the
 * edge it is aligned to: "bottom-right" means below the trigger with its left
 * edge on the trigger's left edge (growing right), which Radix calls
 * side="bottom" align="start".
 */
export function placementToSideAlign(placement: ScaleMenuFlyoutPlacement): {
  side: "top" | "bottom" | "left" | "right";
  align: "start" | "center" | "end";
} {
  switch (placement) {
    case "bottom-right":
      return { side: "bottom", align: "start" };
    case "bottom-left":
      return { side: "bottom", align: "end" };
    case "top-right":
      return { side: "top", align: "start" };
    case "top-left":
      return { side: "top", align: "end" };
    case "left":
      return { side: "left", align: "start" };
    case "right":
      return { side: "right", align: "start" };
    default:
      return { side: "bottom", align: "start" };
  }
}
