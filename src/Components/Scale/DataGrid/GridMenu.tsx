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

import type { ReactNode } from "react";
import { ScaleIcon } from "../icons";
import {
  ScaleMenuFlyout,
  ScaleMenuFlyoutItem,
  ScaleMenuFlyoutList,
} from "../MenuFlyout";
import { gridButtonClasses } from "./GridButton";
import type { DataGridLocalization, InternalField } from "./types";

export interface GridMenuProps {
  fields: InternalField[];
  sortable: boolean;
  selectable: boolean;
  localization?: DataGridLocalization;
  /** Slot="menu" children handed in by the consumer. */
  menuContent?: ReactNode;
  onToggleSort: (columnIndex: number) => void;
  onToggleVisibility: (columnIndex: number) => void;
  onToggleSelectAll: () => void;
}

/** The arrow that marks the active sort direction, blank when unsorted. */
function SortArrow({ direction }: { direction: InternalField["sortDirection"] }) {
  return (
    <ScaleIcon
      name={
        direction === "descending"
          ? "navigation-collapse-down"
          : "navigation-collapse-up"
      }
      size={16}
      className={direction === "none" ? "opacity-0" : undefined}
    />
  );
}

/**
 * The table options flyout, built from the ported ScaleMenuFlyout so consumer
 * menu items (slot="menu") sit in the same primitive they use in the pages.
 */
export function GridMenu({
  fields,
  sortable,
  selectable,
  localization,
  menuContent,
  onToggleSort,
  onToggleVisibility,
  onToggleSelectAll,
}: GridMenuProps) {
  const label = localization?.tableOptions || "Table options";

  return (
    <ScaleMenuFlyout
      triggerAsChild
      trigger={
        <button
          type="button"
          className={gridButtonClasses({ variant: "secondary", iconOnly: true })}
          aria-label={label}
        >
          <ScaleIcon name="service-settings" size={20} />
        </button>
      }
      className="data-grid__settings-menu"
    >
      <ScaleMenuFlyoutList aria-label={label}>
        {sortable ? (
          <ScaleMenuFlyoutItem
            prefix={<ScaleIcon name="action-sort" />}
            sublist={
              <>
                {fields.map((field, columnIndex) =>
                  field.sortable ? (
                    <ScaleMenuFlyoutItem
                      key={columnIndex}
                      prefix={<SortArrow direction={field.sortDirection} />}
                      onSelect={() => onToggleSort(columnIndex)}
                    >
                      {field.label || field.type}
                    </ScaleMenuFlyoutItem>
                  ) : null
                )}
              </>
            }
          >
            {localization?.sortBy || "Sort By"}
          </ScaleMenuFlyoutItem>
        ) : null}

        <ScaleMenuFlyoutItem
          prefix={<ScaleIcon name="action-hide-password" />}
          sublist={
            <>
              {fields.map((field, columnIndex) => (
                <ScaleMenuFlyoutItem
                  key={columnIndex}
                  selected={field.visible}
                  closeOnSelect={false}
                  onSelect={() => onToggleVisibility(columnIndex)}
                >
                  {field.label || field.type}
                </ScaleMenuFlyoutItem>
              ))}
            </>
          }
        >
          {localization?.toggle || "Toggle Visibility"}
        </ScaleMenuFlyoutItem>

        {selectable ? (
          <ScaleMenuFlyoutItem
            prefix={<ScaleIcon name="action-checkmark" />}
            onSelect={() => onToggleSelectAll()}
          >
            {localization?.select || "Select / Deselect All"}
          </ScaleMenuFlyoutItem>
        ) : null}

        {menuContent}
      </ScaleMenuFlyoutList>
    </ScaleMenuFlyout>
  );
}
