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

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { cn } from "../shared/cn";
import {
  ScaleMenuFlyoutContext,
  ScaleMenuFlyoutSubContext,
  SCALE_MENU_FLYOUT_LIST,
  placementToSideAlign,
  type ScaleMenuFlyoutListMarker,
  type ScaleMenuFlyoutPlacement,
} from "./context";

type FlyoutContentProps = ComponentPropsWithoutRef<
  typeof DropdownMenu.Content
>;

export interface ScaleMenuFlyoutListProps
  extends Omit<FlyoutContentProps, "children" | "className"> {
  className?: string;
  /** Alias kept for the upstream class attribute. */
  class?: string;
  children?: ReactNode;
  /** An optional group label rendered above the items. */
  label?: ReactNode;
  /** Where the panel appears, space permitting. */
  placement?: ScaleMenuFlyoutPlacement;
  /** Maximum panel height; defaults to the popper available height. */
  maxHeight?: number | string;
  /** Kept so a list can still be written with slot="sublist". */
  slot?: string;
}

export interface ScaleMenuFlyoutGroupProps
  extends ComponentPropsWithoutRef<typeof DropdownMenu.Group> {
  /** A group label announced by the menu. */
  label?: ReactNode;
}

export interface ScaleMenuFlyoutSeparatorProps
  extends ComponentPropsWithoutRef<typeof DropdownMenu.Separator> {
  className?: string;
}

function toCssLength(value: number | string): string {
  return typeof value === "number" ? value + "px" : value;
}

/**
 * Port of scale-menu-flyout-list (telekom/scale, MPL-2.0).
 *
 * The Radix Content is the positioned host; the inner .menu-flyout-list keeps
 * the surface, scroll region and the two scroll indicators of the shadow DOM.
 */
/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export const ScaleMenuFlyoutList = forwardRef<
  HTMLDivElement,
  ScaleMenuFlyoutListProps
>(function ScaleMenuFlyoutList(
  {
    className,
    class: classProp,
    children,
    label,
    placement: placementProp,
    maxHeight,
    slot,
    side: sideProp,
    align: alignProp,
    sideOffset,
    alignOffset,
    collisionPadding = 10,
    style,
    ...contentProps
  },
  ref
) {
  void slot;

  const flyout = useContext(ScaleMenuFlyoutContext);
  const isSub = useContext(ScaleMenuFlyoutSubContext);
  const placement =
    placementProp ??
    (isSub ? "right" : flyout?.placement ?? "bottom-right");
  const mapped = placementToSideAlign(placement);
  const side = sideProp ?? mapped.side;
  const align = alignProp ?? mapped.align;
  const isSidePlacement = side === "left" || side === "right";
  const resolvedSideOffset =
    sideOffset ?? (isSub || isSidePlacement ? -4 : 4);
  const resolvedAlignOffset =
    alignOffset ?? (isSub || isSidePlacement ? -20 : 0);

  const listRef = useRef<HTMLDivElement>(null);
  const [scroll, setScroll] = useState({ up: false, down: false });

  const updateScroll = useCallback(() => {
    const list = listRef.current;
    if (!list) {
      return;
    }

    const max = list.scrollHeight - list.clientHeight;
    const up = list.scrollTop > 0;
    const down = list.scrollTop < max - 1;

    setScroll((previous) =>
      previous.up === up && previous.down === down
        ? previous
        : { up, down }
    );
  }, []);

  useLayoutEffect(() => {
    updateScroll();

    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") {
      return;
    }

    const observer = new ResizeObserver(updateScroll);
    observer.observe(list);

    return () => observer.disconnect();
  }, [updateScroll]);

  useEffect(() => {
    const frame = requestAnimationFrame(updateScroll);
    return () => cancelAnimationFrame(frame);
  }, [children, updateScroll]);

  const panelMaxHeight =
    maxHeight == null
      ? "var(--radix-dropdown-menu-content-available-height, calc(100vh - 20px))"
      : toCssLength(maxHeight);

  const labelNode =
    label == null ? null : (
      <DropdownMenu.Label className="px-6 pb-1 pt-2 text-[length:var(--telekom-typography-font-size-small)] font-bold text-[color:var(--telekom-color-text-and-icon-additional)]">
        {label}
      </DropdownMenu.Label>
    );

  const panel = (
    <div
      className={cn(
        "menu-flyout-list",
        "relative flex w-max min-w-[8rem] max-w-[calc(100vw-1.25rem)] flex-col overflow-hidden",
        "rounded-[var(--telekom-radius-standard)] bg-[var(--telekom-color-background-surface)]",
        "shadow-[var(--telekom-shadow-overlay)]"
      )}
      style={{ maxHeight: panelMaxHeight }}
    >
      <div
        ref={listRef}
        onScroll={updateScroll}
        className="menu-flyout-list__list min-h-0 flex-1 overflow-y-auto overscroll-contain py-6"
      >
        {labelNode}
        {children}
      </div>

      <span
        aria-hidden="true"
        className={cn(
          "menu-flyout-list__scroll-up-indicator pointer-events-none absolute left-1/2 top-2",
          "w-0 -translate-x-1/2 border-[5px] border-transparent border-t-0",
          "border-b-[5px] border-b-[var(--telekom-color-ui-faint)] transition-opacity",
          scroll.up ? "opacity-100" : "opacity-0"
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "menu-flyout-list__scroll-down-indicator pointer-events-none absolute bottom-2 left-1/2",
          "w-0 -translate-x-1/2 border-[5px] border-transparent border-b-0",
          "border-t-[5px] border-t-[var(--telekom-color-ui-faint)] transition-opacity",
          scroll.down ? "opacity-100" : "opacity-0"
        )}
      />
    </div>
  );

  const contentClass = cn(
    "scale-port",
    "scale-menu-flyout-list",
    "z-[100] outline-none",
    className,
    classProp
  );

  if (isSub) {
    return (
      <DropdownMenu.Portal>
        <DropdownMenu.SubContent
          ref={ref}
          sideOffset={resolvedSideOffset}
          alignOffset={resolvedAlignOffset}
          collisionPadding={collisionPadding}
          className={contentClass}
          style={style}
          {...contentProps}
        >
          {panel}
        </DropdownMenu.SubContent>
      </DropdownMenu.Portal>
    );
  }

  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content
        ref={ref}
        side={side}
        align={align}
        sideOffset={resolvedSideOffset}
        alignOffset={resolvedAlignOffset}
        collisionPadding={collisionPadding}
        className={contentClass}
        style={style}
        {...contentProps}
      >
        {panel}
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  );
});

(ScaleMenuFlyoutList as typeof ScaleMenuFlyoutList & ScaleMenuFlyoutListMarker)[
  SCALE_MENU_FLYOUT_LIST
] = true;

/**
 * A labelled group inside a menu list.
 *
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export function ScaleMenuFlyoutGroup({
  label,
  className,
  children,
  ...rest
}: ScaleMenuFlyoutGroupProps) {
  return (
    <DropdownMenu.Group className={className} {...rest}>
      {label == null ? null : (
        <DropdownMenu.Label className="px-6 pb-1 pt-2 text-[length:var(--telekom-typography-font-size-small)] font-bold text-[color:var(--telekom-color-text-and-icon-additional)]">
          {label}
        </DropdownMenu.Label>
      )}
      {children}
    </DropdownMenu.Group>
  );
}

/**
 * A separator between menu groups.
 *
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export function ScaleMenuFlyoutSeparator({
  className,
  ...rest
}: ScaleMenuFlyoutSeparatorProps) {
  return (
    <DropdownMenu.Separator
      className={cn(
        "mx-6 my-2 h-px bg-[var(--telekom-color-ui-faint)]",
        className
      )}
      {...rest}
    />
  );
}
