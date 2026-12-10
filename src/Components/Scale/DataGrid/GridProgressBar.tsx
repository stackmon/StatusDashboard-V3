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

import { ScaleIcon } from "../icons";
import { cn } from "../shared/cn";

export interface GridProgressBarProps {
  percentage: number;
  showStatus?: boolean;
  /** Hide the bar from assistive technology (used by the `bar` cell style). */
  decorative?: boolean;
  className?: string;
}

/**
 * Port of scale-progress-bar for the grid's `graph` cell.
 *
 * Upstream mounted the whole component; the grid only needs the mute variant
 * without a label, so this keeps the outer/inner track markup, the 6px track,
 * the status text and the success icon at 100%.
 */
export function GridProgressBar({
  percentage,
  showStatus,
  decorative,
  className,
}: GridProgressBarProps) {
  const value = Math.max(0, Math.min(100, percentage));

  return (
    <div
      className={cn(
        "scale-port scale-progress-bar progress-bar w-full max-w-[30rem]",
        className
      )}
      aria-hidden={decorative ? true : undefined}
    >
      {showStatus ? (
        <div className="progress-bar__top-container flex items-center justify-between">
          <span> </span>
          {value < 100 ? (
            <div
              className="progress-bar__status py-[var(--telekom-spacing-composition-space-05)] text-[color:var(--telekom-color-text-and-icon-standard)] [font:var(--telekom-text-style-ui)] [font-variant-numeric:tabular-nums]"
              aria-hidden="true"
            >
              {percentage}%
            </div>
          ) : (
            <div className="progress-bar__icon text-[color:var(--telekom-color-text-and-icon-functional-success)]">
              <ScaleIcon name="action-success" size={16} decorative />
            </div>
          )}
        </div>
      ) : null}
      <div className="progress-bar__wrapper flex w-full items-center">
        <div
          className="progress-bar__outer relative h-[6px] w-full overflow-hidden rounded-[var(--telekom-radius-pill)] bg-[var(--telekom-color-ui-faint)]"
          role={decorative ? undefined : "progressbar"}
          aria-valuemin={decorative ? undefined : 0}
          aria-valuemax={decorative ? undefined : 100}
          aria-valuenow={decorative ? undefined : percentage}
          aria-valuetext={decorative ? undefined : percentage + "%"}
        >
          {value > 0 ? (
            <div
              className="progress-bar__inner absolute top-0 left-0 h-[4px] rounded-[var(--telekom-radius-pill)] bg-[var(--telekom-color-primary-standard)]"
              style={{ width: value + "%" }}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
