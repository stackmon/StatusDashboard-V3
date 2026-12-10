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

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Shared class joiner for the ported Scale components.
 *
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
