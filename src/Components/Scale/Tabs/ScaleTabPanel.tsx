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
  forwardRef,
  useContext,
  useId,
  type ComponentPropsWithoutRef,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "../shared/cn";
import { ScaleTabListContext, ScaleTabNavContext } from "./context";

type TabContentProps = ComponentPropsWithoutRef<typeof Tabs.Content>;

export interface ScaleTabPanelProps extends Omit<TabContentProps, "value"> {
  /** Optional; ScaleTabNav assigns the matching header value when omitted. */
  value?: string;
  /** Standalone only; inside ScaleTabNav the Tabs root owns the selection. */
  selected?: boolean;
  /** Keep the panel children mounted while another tab is active. */
  keepMounted?: boolean;
  /** Consumed by ScaleTabNav, never forwarded to the DOM. */
  slot?: string;
  /** Alias for className. */
  class?: string;
}

/**
 * Port of scale-tab-panel (telekom/scale, MPL-2.0).
 *
 * The panel registers itself next to its header and portals Tabs.Content to a
 * host outside the tablist. That keeps role="tabpanel" out of role="tablist"
 * while still letting a wrapper component own the header and panel pair.
 */
export const ScaleTabPanel = forwardRef<HTMLDivElement, ScaleTabPanelProps>(
  function ScaleTabPanel(
    {
      className,
      class: classProp,
      children,
      value,
      selected,
      keepMounted,
      slot,
      hidden,
      tabIndex,
      ...contentProps
    },
    ref
  ) {
    void slot;

    const list = useContext(ScaleTabListContext);
    const nav = useContext(ScaleTabNavContext);
    const instanceId = useId();

    const registeredValue = list
      ? list.registerPanel(instanceId, value)
      : value;
    const resolvedValue = registeredValue ?? "";

    const shouldKeepMounted = keepMounted ?? nav?.keepMounted ?? false;
    const isSelected =
      selected ??
      (registeredValue !== undefined && nav?.activeValue === registeredValue);

    const panelClass = cn(
      "scale-port scale-tab-panel tab-panel mt-6",
      className,
      classProp
    );

    // Radix sets hidden itself for the normal (unmounted) case. Passing
    // hidden={undefined} would override that internal prop, so only control
    // hidden when the panel is force-mounted or the caller asked for it.
    const hiddenProps = shouldKeepMounted
      ? { hidden: !isSelected }
      : hidden !== undefined
        ? { hidden }
        : {};

    if (nav) {
      if (!nav.panelHost) {
        return null;
      }

      return createPortal(
        <Tabs.Content
          {...contentProps}
          ref={ref}
          value={resolvedValue}
          forceMount={shouldKeepMounted ? true : undefined}
          {...hiddenProps}
          tabIndex={tabIndex ?? 0}
          className={panelClass}
        >
          {children}
        </Tabs.Content>,
        nav.panelHost
      );
    }

    return (
      <div
        {...contentProps}
        ref={ref}
        role={selected === undefined ? undefined : "tabpanel"}
        hidden={selected === false ? true : hidden}
        data-state={
          selected === undefined
            ? undefined
            : selected
              ? "active"
              : "inactive"
        }
        tabIndex={
          tabIndex ?? (selected === undefined ? undefined : selected ? 0 : -1)
        }
        className={panelClass}
      >
        {children}
      </div>
    );
  }
);
