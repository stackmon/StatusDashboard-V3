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

const ICON_SIZE = 20;

export interface GridPaginationProps {
  /** Index of the first element on the current page. */
  startElement: number;
  totalElements: number;
  pageSize: number;
  /** Hides the top/bottom borders, as the grid does on desktop. */
  hideBorder?: boolean;
  onNavigate: (startElement: number) => void;
}

/**
 * Port of scale-pagination, kept internal to the grid because the port has no
 * standalone pagination component in this workspace.
 *
 * The DOM order matches upstream (info first, then the four prompts) and the
 * visual order comes from `order`: first/previous before the info block,
 * next/last after it. At viewport widths under 640px the component stacks, the
 * inline info block hides and the responsive info block takes over.
 */
export function GridPagination({
  startElement,
  totalElements,
  pageSize,
  hideBorder,
  onNavigate,
}: GridPaginationProps) {
  const total = totalElements;
  const start = total === 0 ? 0 : startElement + 1;
  const end = Math.min(startElement + pageSize, total);
  const isAtStart = start === 1 || total === 0;
  const isAtEnd = end === total;
  /** Upstream keeps the info block wide enough for the largest page count. */
  const infoWidth = (String(total).length * 3 + 3) * 9;

  const prompt = (
    className: string,
    label: string,
    disabled: boolean,
    icon: "navigation-double-left" | "navigation-left" | "navigation-right" | "navigation-double-right",
    onClick: () => void
  ) => (
    <button
      type="button"
      className={cn(
        "flex h-[44px] w-[44px] shrink-0 items-center justify-center border border-[var(--telekom-color-ui-faint)] bg-transparent p-0",
        "focus:outline-2 focus:outline-offset-[-3px]",
        "focus:outline-[var(--telekom-color-functional-focus-standard)]",
        "enabled:cursor-pointer disabled:text-[color:var(--telekom-color-text-and-icon-disabled)]",
        "enabled:text-[color:var(--telekom-color-ui-extra-strong)]",
        "enabled:hover:z-[1] enabled:hover:border-[var(--telekom-color-primary-hovered)]",
        "enabled:hover:text-[color:var(--telekom-color-text-and-icon-primary-hovered)]",
        "max-[639px]:flex-1",
        hideBorder &&
          "max-[639px]:border-t-0 max-[639px]:border-b-0 max-[639px]:rounded-none",
        className,
        disabled && "cursor-default"
      )}
      disabled={disabled}
      aria-label={label}
      onClick={onClick}
    >
      <ScaleIcon name={icon} size={ICON_SIZE} decorative />
    </button>
  );

  return (
    <div
      className={cn(
        "pagination flex flex-wrap overflow-auto",
        hideBorder && "pagination--hide-borders",
        "max-[639px]:w-full max-[639px]:flex-col"
      )}
    >
      <div
        className={cn(
          "pagination__info-responsive hidden text-center",
          "text-[length:var(--telekom-typography-font-size-small)]",
          "font-[number:var(--telekom-typography-font-weight-medium)]",
          "border border-[var(--telekom-color-ui-faint)] border-b-0",
          "rounded-t-[var(--telekom-radius-standard)]",
          "leading-[42px] whitespace-nowrap",
          "order-0 max-[639px]:block",
          hideBorder && "border-0 max-[639px]:border-b-0"
        )}
      >
        <span className="font-[number:var(--telekom-typography-font-weight-bold)] text-[color:var(--telekom-color-text-and-icon-primary-standard)]">
          {start}-{end}
        </span>{" "}
        / {total}
      </div>

      <div className="pagination__button-wrapper flex">
        <div
          className={cn(
            "pagination__info order-1 shrink-0 border-x-0 border-y border-[var(--telekom-color-ui-faint)]",
            "text-center text-[length:var(--telekom-typography-font-size-small)]",
            "font-[number:var(--telekom-typography-font-weight-medium)] leading-[42px] whitespace-nowrap",
            "px-[var(--telekom-spacing-composition-space-04)]",
            "max-[639px]:hidden",
            hideBorder && "border-0"
          )}
          style={{ width: infoWidth }}
        >
          <span className="font-[number:var(--telekom-typography-font-weight-bold)] text-[color:var(--telekom-color-text-and-icon-primary-standard)]">
            {start}-{end}
          </span>{" "}
          / {total}
        </div>

        {prompt(
          cn(
            "pagination__first-prompt order-0 -mr-px",
            hideBorder
              ? "max-[639px]:rounded-none border-l-transparent max-[639px]:border-l-0"
              : "rounded-l-[var(--telekom-radius-standard)]"
          ),
          "Go to first page",
          isAtStart,
          "navigation-double-left",
          () => onNavigate(0)
        )}

        {prompt(
          cn("pagination__prev-prompt order-0"),
          "Go to previous page",
          isAtStart,
          "navigation-left",
          () => onNavigate(Math.max(0, startElement - pageSize))
        )}

        {prompt(
          cn("pagination__next-prompt order-2 max-[639px]:-ml-px"),
          "Go to next page",
          isAtEnd,
          "navigation-right",
          () => onNavigate(startElement + pageSize)
        )}

        {prompt(
          cn(
            "pagination__last-prompt order-2 -ml-px",
            hideBorder
              ? "max-[639px]:rounded-none border-r-transparent max-[639px]:border-r-0"
              : "rounded-r-[var(--telekom-radius-standard)]"
          ),
          "Go to last page",
          isAtEnd,
          "navigation-double-right",
          () =>
            onNavigate(
              pageSize > 0 ? Math.ceil((total - pageSize) / pageSize) * pageSize : 0
            )
        )}
      </div>
    </div>
  );
}
