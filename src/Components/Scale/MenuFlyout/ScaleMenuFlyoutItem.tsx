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
  Children,
  Fragment,
  cloneElement,
  forwardRef,
  isValidElement,
  useContext,
  type AnchorHTMLAttributes,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { ScaleIcon } from "../icons";
import { cn } from "../shared/cn";
import {
  ScaleMenuFlyoutContext,
  ScaleMenuFlyoutSubContext,
  SCALE_MENU_FLYOUT_LIST,
  type ScaleMenuFlyoutListMarker,
} from "./context";
import { ScaleMenuFlyoutList } from "./ScaleMenuFlyoutList";

type FlyoutItemProps = ComponentPropsWithoutRef<typeof DropdownMenu.Item>;

export interface ScaleMenuFlyoutItemProps
  extends Omit<
    FlyoutItemProps,
    | "children"
    | "className"
    | "onSelect"
    | "asChild"
    | "prefix"
    | "suffix"
  > {
  className?: string;
  /** Alias kept for the upstream class attribute. */
  class?: string;
  children?: ReactNode;
  prefix?: ReactNode;
  suffix?: ReactNode;
  /** A nested menu. A ScaleMenuFlyoutList or raw menu items are accepted. */
  sublist?: ReactNode;
  /** Checkbox semantics with a visible checkmark when true. */
  selected?: boolean;
  disabled?: boolean;
  /** Set false to hide the item completely. */
  visibility?: boolean;
  href?: string;
  target?: AnchorHTMLAttributes<HTMLAnchorElement>["target"];
  rel?: string;
  /** Upstream active style. */
  active?: boolean;
  /** Override the flyout-level closeOnSelect. */
  closeOnSelect?: boolean;
  onSelect?: (event: Event) => void;
  /** Upstream event name. */
  onScaleSelect?: (event: Event) => void;
  /** Kept so a menu item can still be written with slot="menu". */
  slot?: string;
  /** Upstream checkbox/radio switch. selected still drives the checkmark. */
  checkable?: "checkbox" | "radio" | null;
  /** Show the right chevron even without a sublist. */
  cascade?: boolean;
  /** Kept for API parity; passed through as data-value. */
  value?: string;
}

interface SlotParts {
  content: ReactNode[];
  prefix: ReactNode[];
  suffix: ReactNode[];
  sublist: ReactNode[];
}

function stripSlot(element: ReactElement): ReactElement {
  const props = {
    ...(element.props as Record<string, unknown>),
    slot: undefined,
  };
  return cloneElement(element, props);
}

function splitSlots(children: ReactNode): SlotParts {
  const parts: SlotParts = {
    content: [],
    prefix: [],
    suffix: [],
    sublist: [],
  };

  const visit = (node: ReactNode) => {
    Children.forEach(node, (child) => {
      if (child == null || typeof child === "boolean") {
        return;
      }

      if (!isValidElement(child)) {
        parts.content.push(child);
        return;
      }

      if (child.type === Fragment) {
        visit((child.props as { children?: ReactNode }).children);
        return;
      }

      const slot = (child.props as { slot?: string }).slot;
      if (slot === "prefix") {
        parts.prefix.push(stripSlot(child));
        return;
      }
      if (slot === "suffix") {
        parts.suffix.push(stripSlot(child));
        return;
      }
      if (slot === "sublist") {
        parts.sublist.push(stripSlot(child));
        return;
      }

      parts.content.push(child);
    });
  };

  visit(children);
  return parts;
}

function isMenuFlyoutList(node: ReactNode): boolean {
  return (
    isValidElement(node) &&
    Boolean(
      (node.type as unknown as ScaleMenuFlyoutListMarker)[
        SCALE_MENU_FLYOUT_LIST
      ]
    )
  );
}

function hasNode(node: ReactNode): boolean {
  return node != null && node !== false && Children.count(node) > 0;
}

function keyedNodes(node: ReactNode, prefix: string): ReactNode {
  if (!Array.isArray(node)) {
    return node;
  }
  return node.map((child, index) => (
    <Fragment key={prefix + "-" + index}>{child}</Fragment>
  ));
}

/**
 * Port of scale-menu-flyout-item (telekom/scale, MPL-2.0).
 *
 * A Radix Item, CheckboxItem or SubTrigger is the host; the inner
 * .menu-flyout-item span keeps the upstream row layout, prefix, suffix and
 * checkmark. Children with slot="prefix" / slot="suffix" / slot="sublist" are
 * still supported, so the blueprint markup can be dropped in unchanged.
 */
/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export const ScaleMenuFlyoutItem = forwardRef<
  HTMLElement,
  ScaleMenuFlyoutItemProps
>(function ScaleMenuFlyoutItem(
  {
    className,
    class: classProp,
    children,
    prefix,
    suffix,
    sublist,
    selected,
    disabled,
    visibility = true,
    href,
    target,
    rel,
    active,
    closeOnSelect,
    onSelect,
    onScaleSelect,
    slot,
    checkable,
    cascade,
    value,
    ...itemProps
  },
  ref
) {
  void slot;

  const flyout = useContext(ScaleMenuFlyoutContext);
  const parts = splitSlots(children);

  const prefixNode =
    prefix ?? (parts.prefix.length > 0 ? parts.prefix : null);
  const suffixNode =
    suffix ?? (parts.suffix.length > 0 ? parts.suffix : null);
  const sublistNode =
    sublist ??
    (parts.sublist.length === 1
      ? parts.sublist[0]
      : parts.sublist.length > 0
        ? parts.sublist
        : null);

  const hasSublist = hasNode(sublistNode);
  const isCheckable = selected !== undefined || checkable != null;
  const showCascade = hasSublist || Boolean(cascade);
  const shouldClose = closeOnSelect ?? flyout?.closeOnSelect ?? true;
  const contentNodes = parts.content.map((node, index) => (
    <Fragment key={"scale-menu-flyout-content-" + index}>{node}</Fragment>
  ));

  const handleSelect = (event: Event) => {
    onScaleSelect?.(event);
    onSelect?.(event);

    if (!shouldClose || event.defaultPrevented) {
      event.preventDefault();
    }
  };

  if (!visibility) {
    return null;
  }

  const rootClass = cn(
    "scale-port",
    "scale-menu-flyout-item",
    "group relative block",
    "px-[var(--telekom-spacing-composition-space-02)]",
    "outline-none",
    hasSublist && "scale-menu-trigger",
    active && "menu-flyout-item--active",
    disabled && "menu-flyout-item--disabled",
    active &&
      "before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-[var(--telekom-color-primary-standard)] before:content-['']",
    className,
    classProp
  );

  const itemClass = cn(
    "menu-flyout-item",
    "relative flex items-stretch text-left",
    "text-[length:var(--telekom-typography-font-size-body)] leading-[2.635]",
    "select-none whitespace-nowrap rounded-none",
    "pl-[calc(var(--telekom-spacing-composition-space-08)-var(--telekom-spacing-composition-space-02))]",
    "pr-[calc(var(--telekom-spacing-composition-space-08)-var(--telekom-spacing-composition-space-02))]",
    "max-w-[calc(100vw-4.25rem)] overflow-hidden min-w-fit",
    "text-[color:var(--telekom-color-text-and-icon-standard)]",
    disabled
      ? "cursor-not-allowed text-[color:var(--telekom-color-text-and-icon-disabled)]"
      : "cursor-pointer",
    !disabled &&
      "group-hover:text-[color:var(--telekom-color-text-and-icon-primary-hovered)]",
    !disabled &&
      "group-focus-visible:text-[color:var(--telekom-color-text-and-icon-standard)]",
    active && "text-[color:var(--telekom-color-text-and-icon-primary-standard)]",
    "group-data-[state=open]:text-[color:var(--telekom-color-text-and-icon-primary-standard)]",
    "group-focus-visible:[outline:2px_solid_var(--telekom-color-functional-focus-standard)]",
    "group-focus-visible:rounded-[var(--telekom-radius-small)]"
  );

  const prefixClass =
    "menu-flyout-item__prefix mr-2 flex flex-none items-center";
  const suffixClass = "menu-flyout-item__suffix flex flex-none items-center";

  const inner = (
    <span className={itemClass}>
      {isCheckable || prefixNode != null ? (
        <span className={prefixClass}>
          {isCheckable ? (
            <ScaleIcon
              name="action-checkmark"
              size={16}
              decorative
              className={cn(
                "menu-flyout-item__check",
                !selected && "invisible"
              )}
            />
          ) : null}
          {keyedNodes(prefixNode, "scale-menu-flyout-prefix")}
        </span>
      ) : null}

      <span className="menu-flyout-item__label min-w-0 flex-1 basis-0 overflow-hidden text-ellipsis">
        {contentNodes}
      </span>

      {showCascade || suffixNode != null ? (
        <span className={suffixClass}>
          {showCascade ? (
            <ScaleIcon
              name="navigation-right"
              size={16}
              decorative
              className="menu-flyout-item__cascade ml-4"
            />
          ) : (
            <span className="ml-4">
              {keyedNodes(suffixNode, "scale-menu-flyout-suffix")}
            </span>
          )}
        </span>
      ) : null}
    </span>
  );

  const subListNode = hasSublist
    ? isMenuFlyoutList(sublistNode)
      ? (sublistNode as ReactElement)
      : <ScaleMenuFlyoutList>{sublistNode}</ScaleMenuFlyoutList>
    : null;

  if (hasSublist) {
    return (
      <DropdownMenu.Sub>
        <DropdownMenu.SubTrigger
          ref={ref as Ref<HTMLDivElement>}
          className={rootClass}
          disabled={disabled}
          {...itemProps}
        >
          {inner}
        </DropdownMenu.SubTrigger>
        <ScaleMenuFlyoutSubContext.Provider value={true}>
          {subListNode}
        </ScaleMenuFlyoutSubContext.Provider>
      </DropdownMenu.Sub>
    );
  }

  if (href) {
    const anchor = (
      <a
        href={disabled ? undefined : href}
        target={target}
        rel={rel}
        aria-disabled={disabled || undefined}
        className="block text-inherit no-underline outline-none"
      >
        {inner}
      </a>
    );

    if (isCheckable) {
      return (
        <DropdownMenu.CheckboxItem
          ref={ref as Ref<HTMLDivElement>}
          asChild
          checked={selected ?? false}
          disabled={disabled}
          onSelect={handleSelect}
          className={rootClass}
          {...itemProps}
        >
          {anchor}
        </DropdownMenu.CheckboxItem>
      );
    }

    return (
      <DropdownMenu.Item
        ref={ref as Ref<HTMLDivElement>}
        asChild
        disabled={disabled}
        onSelect={handleSelect}
        className={rootClass}
        {...itemProps}
      >
        {anchor}
      </DropdownMenu.Item>
    );
  }

  if (isCheckable) {
    return (
      <DropdownMenu.CheckboxItem
        ref={ref as Ref<HTMLDivElement>}
        checked={selected ?? false}
        disabled={disabled}
        onSelect={handleSelect}
        className={rootClass}
        {...itemProps}
      >
        {inner}
      </DropdownMenu.CheckboxItem>
    );
  }

  return (
    <DropdownMenu.Item
      ref={ref as Ref<HTMLDivElement>}
      disabled={disabled}
      onSelect={handleSelect}
      className={rootClass}
      {...itemProps}
    >
      {inner}
    </DropdownMenu.Item>
  );
});
