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

import "./ScaleNotificationStack.css";
import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../shared/cn";

export type ScaleNotificationStackPosition =
  | "static"
  | "top-start"
  | "top-end"
  | "bottom-start"
  | "bottom-end";

export interface ScaleNotificationStackProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "aria-label"> {
  /** `static` stacks in the page flow; the others pin the stack to a corner. */
  position?: ScaleNotificationStackPosition;
  /** Accessible name of the region that wraps the notifications. */
  "aria-label"?: string;
  children?: ReactNode;
}

/**
 * Presentational host for a group of notifications.
 *
 * Upstream had no container: every toast was positioned by the consuming app.
 * The port adds this thin wrapper so a stack is one element with one gap, and
 * so a screen reader gets a named region around otherwise loose live regions.
 */
export const ScaleNotificationStack = forwardRef<
  HTMLDivElement,
  ScaleNotificationStackProps
>(function ScaleNotificationStack(
  {
    position = "static",
    className,
    children,
    role = "region",
    "aria-label": ariaLabel = "Notifications",
    ...rest
  },
  ref
) {
  return (
    <div
      {...rest}
      ref={ref}
      role={role}
      aria-label={ariaLabel}
      data-position={position}
      className={cn("scale-port", "scale-notification-stack", className)}
    >
      {children}
    </div>
  );
});

ScaleNotificationStack.displayName = "ScaleNotificationStack";
