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
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export const EMPTY_VALUE = "__scale_dropdown_select_empty_value__";

/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export function toInternalValue(
  value: string | null | undefined
): string | undefined {
  if (value == null) return undefined;
  return value === "" ? EMPTY_VALUE : value;
}

/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export function fromInternalValue(value: string): string {
  return value === EMPTY_VALUE ? "" : value;
}
