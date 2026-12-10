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

export interface ScaleTabRegistryEntry {
  id: string;
  value: string;
  disabled?: boolean;
}

export interface ScaleTabRegistry {
  headers: ScaleTabRegistryEntry[];
  panels: ScaleTabRegistryEntry[];
  registerHeader: (
    id: string,
    explicit: string | undefined,
    disabled: boolean
  ) => string;
  registerPanel: (id: string, explicit: string | undefined) => string;
}

export interface ScaleTabListContextValue {
  registerHeader: ScaleTabRegistry["registerHeader"];
  registerPanel: ScaleTabRegistry["registerPanel"];
}

export interface ScaleTabNavContextValue {
  /** The currently selected value, used by panels that stay mounted. */
  activeValue?: string;
  /** Whether inactive panels keep their children mounted. */
  keepMounted: boolean;
  /** DOM node outside the tablist where panels are portalled. */
  panelHost: HTMLElement | null;
}

export const ScaleTabNavContext =
  createContext<ScaleTabNavContextValue | null>(null);

/**
 * Present only inside the Tabs.List owned by ScaleTabNav. Headers and panels
 * register themselves here, so a wrapper component such as RegionSelector's
 * TabItem can return a fragment without the nav having to inspect it.
 */
export const ScaleTabListContext =
  createContext<ScaleTabListContextValue | null>(null);
