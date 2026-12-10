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

import * as Tabs from "@radix-ui/react-tabs";
import {
  Fragment,
  forwardRef,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { cn } from "../shared/cn";
import { ScaleTabListContext, ScaleTabNavContext } from "./context";
import { createTabRegistry, splitTabChildren } from "./utils";

type TabsRootProps = ComponentPropsWithoutRef<typeof Tabs.Root>;

export interface ScaleTabNavProps
  extends Omit<
    TabsRootProps,
    | "children"
    | "className"
    | "value"
    | "defaultValue"
    | "onValueChange"
    | "onSelect"
  > {
  className?: string;
  /** Alias for className. */
  class?: string;
  children?: ReactNode;
  /** Controlled selection. */
  selected?: string;
  /** Controlled selection, React naming. */
  value?: string;
  /** Uncontrolled initial selection. */
  defaultSelected?: string;
  /** Uncontrolled initial selection, React naming. */
  defaultValue?: string;
  onSelect?: (value: string) => void;
  onValueChange?: (value: string) => void;
  /** Accessible name for the tablist. */
  ariaLabel?: string;
  /** Consumed by the parent, never forwarded to the DOM. */
  slot?: string;
  /** Keep every panel's children mounted and hidden when inactive. */
  keepMounted?: boolean;
  listClassName?: string;
  /** Wrap keyboard navigation at the ends. Radix defaults to true. */
  loop?: boolean;
}

/**
 * Port of scale-tab-nav (telekom/scale, MPL-2.0).
 *
 * Headers and panels register themselves with the nav, so a wrapper component
 * can return a fragment with slot="tab" and slot="panel" (RegionSelector's
 * TabItem) without the nav inspecting it. Headers stay inside the Radix
 * Tabs.List; panels are portalled to a host outside the tablist so the ARIA
 * tree never nests role="tabpanel" inside role="tablist".
 */
export const ScaleTabNav = forwardRef<HTMLDivElement, ScaleTabNavProps>(
  function ScaleTabNav(
    {
      className,
      class: classProp,
      children,
      selected,
      value,
      defaultSelected,
      defaultValue,
      onSelect,
      onValueChange,
      ariaLabel,
      slot,
      keepMounted = true,
      listClassName,
      loop,
      "aria-label": ariaLabelProp,
      ...rootProps
    },
    ref
  ) {
    void slot;

    const childrenParts = useMemo(
      () => splitTabChildren(children),
      [children]
    );

    const registry = createTabRegistry();
    const registryRef = useRef(registry);
    registryRef.current = registry;

    const [panelHost, setPanelHost] = useState<HTMLDivElement | null>(null);
    const panelHostRef = useCallback((node: HTMLDivElement | null) => {
      setPanelHost(node);
    }, []);

    const listRef = useRef<HTMLDivElement | null>(null);

    const hasExplicitInitial =
      defaultSelected !== undefined || defaultValue !== undefined;
    const controlledValue = value ?? selected;
    const isControlled = controlledValue !== undefined;

    const [internalValue, setInternalValue] = useState<string | undefined>(
      defaultSelected ?? defaultValue ?? "scale-tab-0"
    );

    const activeValue = isControlled ? controlledValue : internalValue;

    useLayoutEffect(() => {
      if (isControlled || hasExplicitInitial) {
        return;
      }

      const headers = registryRef.current.headers;
      const current = headers.find((header) => header.value === activeValue);
      if (current && !current.disabled) {
        return;
      }

      const firstEnabled = headers.find((header) => !header.disabled);
      if (firstEnabled && firstEnabled.value !== activeValue) {
        setInternalValue(firstEnabled.value);
      }
    });

    // Radix keeps every trigger at tabindex=-1 until the tablist itself
    // receives focus. The APG tabs pattern expects the selected tab to be the
    // one tab stop, so put it back into the tab order after each selection
    // change. Focus-driven roving stays owned by Radix (this effect does not
    // run when only focus moves).
    useLayoutEffect(() => {
      const list = listRef.current;
      if (!list) {
        return;
      }
      const triggers = list.querySelectorAll<HTMLElement>('[role="tab"]');
      triggers.forEach((trigger) => {
        trigger.tabIndex =
          trigger.getAttribute("aria-selected") === "true" ? 0 : -1;
      });
    }, [activeValue]);

    const handleValueChange = (next: string) => {
      if (!isControlled) {
        setInternalValue(next);
      }
      onValueChange?.(next);
      onSelect?.(next);
    };

    const contextValue = useMemo(
      () => ({ activeValue, keepMounted, panelHost }),
      [activeValue, keepMounted, panelHost]
    );

    const listContextValue = {
      registerHeader: registry.registerHeader,
      registerPanel: registry.registerPanel,
    };

    const titleNodes = childrenParts.titles.map((title, index) => (
      <Fragment key={`scale-tab-title-${index}`}>{title}</Fragment>
    ));

    const contentNodes = childrenParts.content.map((node, index) => (
      <Fragment key={`scale-tab-content-${index}`}>{node}</Fragment>
    ));

    return (
      <div
        ref={ref}
        className={cn(
          "scale-port",
          "scale-tab-nav",
          "tab-nav",
          className,
          classProp
        )}
      >
        <ScaleTabNavContext.Provider value={contextValue}>
          <Tabs.Root
            {...rootProps}
            value={activeValue}
            onValueChange={handleValueChange}
          >
            <div className="tab-nav__body">
              {titleNodes.length > 0 ? (
                <div className="tab-nav__title">{titleNodes}</div>
              ) : null}

              <ScaleTabListContext.Provider value={listContextValue}>
                <Tabs.List
                  ref={listRef}
                  tabIndex={-1}
                  className={cn(
                    "tab-nav__list flex flex-wrap items-center",
                    listClassName
                  )}
                  aria-label={ariaLabel ?? ariaLabelProp}
                  loop={loop}
                >
                  {contentNodes}
                </Tabs.List>
              </ScaleTabListContext.Provider>

              <div ref={panelHostRef} className="tab-nav__panels" />
            </div>
          </Tabs.Root>
        </ScaleTabNavContext.Provider>
      </div>
    );
  }
);
