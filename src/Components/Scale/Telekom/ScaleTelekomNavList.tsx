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

import "./ScaleTelekomNavList.css";
import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../shared/cn";
import {
  ScaleTelekomNavListContext,
  type ScaleTelekomNavAlignment,
  type ScaleTelekomNavVariant,
} from "./context";

export interface ScaleTelekomNavListProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "role"> {
  /** Which region of the header the list belongs to. Defaults to `main-nav`. */
  variant?: ScaleTelekomNavVariant;
  alignment?: ScaleTelekomNavAlignment;
  /**
   * Forwarded to the list element. Upstream defaults it to `menu`, which also
   * turns the items into `menuitem`s; pass `null` to render a plain grouping.
   */
  role?: string | null;
  children?: ReactNode;
}

/**
 * Port of `scale-telekom-nav-list` (telekom/scale, MPL-2.0).
 *
 * The web component pushed its `variant` onto every child element and closed
 * expanded flyout siblings through a DOM event; the port hands the variant to
 * the items through context instead.
 */
export const ScaleTelekomNavList = forwardRef<
  HTMLDivElement,
  ScaleTelekomNavListProps
>(function ScaleTelekomNavList(
  { variant = "main-nav", alignment = "left", role = "menu", className, children, ...rest },
  ref
) {
  return (
    <ScaleTelekomNavListContext.Provider value={{ variant, alignment, role }}>
      <div
        ref={ref}
        role={role ?? undefined}
        data-variant={variant}
        data-alignment={alignment}
        className={cn(
          "scale-port",
          "scale-telekom-nav-list",
          "flex h-full w-full items-stretch",
          alignment === "left" && "justify-start",
          alignment === "center" && "justify-center",
          alignment === "right" && "justify-end",
          className
        )}
        {...rest}
      >
        {children}
      </div>
    </ScaleTelekomNavListContext.Provider>
  );
});
