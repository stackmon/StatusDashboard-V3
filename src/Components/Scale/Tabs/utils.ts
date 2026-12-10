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

import {
  Children,
  Fragment,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";
import type { ScaleTabRegistry } from "./context";

export function createTabRegistry(): ScaleTabRegistry {
  const headers: ScaleTabRegistry["headers"] = [];
  const panels: ScaleTabRegistry["panels"] = [];
  const headerById = new Map<string, ScaleTabRegistry["headers"][number]>();
  const panelById = new Map<string, ScaleTabRegistry["panels"][number]>();

  const registerHeader: ScaleTabRegistry["registerHeader"] = (
    id,
    explicit,
    disabled
  ) => {
    const existing = headerById.get(id);
    if (existing) {
      existing.disabled = disabled;
      return existing.value;
    }

    const value = explicit ?? `scale-tab-${headers.length}`;
    const entry = { id, value, disabled };
    headers.push(entry);
    headerById.set(id, entry);
    return value;
  };

  const registerPanel: ScaleTabRegistry["registerPanel"] = (id, explicit) => {
    const existing = panelById.get(id);
    if (existing) {
      return existing.value;
    }

    const index = panels.length;
    const value =
      explicit ?? headers[index]?.value ?? `scale-tab-${index}`;
    const entry = { id, value };
    panels.push(entry);
    panelById.set(id, entry);
    return value;
  };

  return { headers, panels, registerHeader, registerPanel };
}

function stripSlot(element: ReactElement): ReactElement {
  const props = {
    ...(element.props as Record<string, unknown>),
    slot: undefined,
  };
  return cloneElement(element as ReactElement<Record<string, unknown>>, props);
}

export interface ScaleTabChildren {
  titles: ReactNode[];
  content: ReactNode[];
}

/**
 * Pulls direct (and fragment-level) slot="title" children out of the tablist.
 * Everything else is left untouched inside the tablist so wrapper components
 * keep working; headers and panels then register themselves through context.
 */
export function splitTabChildren(children: ReactNode): ScaleTabChildren {
  const titles: ReactNode[] = [];
  const content: ReactNode[] = [];

  const visit = (node: ReactNode) => {
    Children.forEach(node, (child) => {
      if (!isValidElement(child)) {
        if (child !== null && child !== undefined && child !== false) {
          content.push(child);
        }
        return;
      }

      if (child.type === Fragment) {
        visit((child.props as { children?: ReactNode }).children);
        return;
      }

      if ((child.props as { slot?: string }).slot === "title") {
        titles.push(stripSlot(child));
        return;
      }

      content.push(child);
    });
  };

  visit(children);
  return { titles, content };
}
