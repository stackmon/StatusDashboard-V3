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

/**
 * Radix Select refuses an empty string as an item value, while the Scale
 * web component (and the Status Dashboard blueprint) uses value="" for the
 * "All …" choice of every filter. Items translate "" to this sentinel and the
 * root translates it back on the way out, so value="" stays a selectable,
 * displayed option instead of collapsing into "no selection".
 */
export const EMPTY_VALUE = "__scale_dropdown_select_empty_value__";

export function toInternalValue(
  value: string | null | undefined
): string | undefined {
  if (value == null) return undefined;
  return value === "" ? EMPTY_VALUE : value;
}

export function fromInternalValue(value: string): string {
  return value === EMPTY_VALUE ? "" : value;
}
