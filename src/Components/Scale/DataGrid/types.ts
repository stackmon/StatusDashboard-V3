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

import type { CSSProperties, MouseEvent, ReactNode } from "react";

/* ------------------------------------------------------------------------- *
 * Public types
 * ------------------------------------------------------------------------- */

/** Every cell renderer the upstream grid supported. */
export type DataGridCellType =
  | "actions"
  | "checkbox"
  | "date"
  | "email"
  | "graph"
  | "html"
  | "link"
  | "number"
  | "select"
  | "tags"
  | "telephone"
  | "text";

export type DataGridSortDirection = "none" | "ascending" | "descending";

export type DataGridSortBy = "text" | "number" | "date";

/** `justify-content` values the upstream grid wrote straight onto the header cell. */
export type DataGridTextAlign = "left" | "center" | "right" | "start" | "end";

export type DataGridTagColor = "standard" | "yellow" | "orange" | "red" | "cyan";

/** A single tag inside a `tags` cell. */
export interface DataGridTag {
  content: ReactNode;
  color?: DataGridTagColor;
  /** `strong` renders the filled scale-tag variant. */
  type?: "strong";
  size?: "small" | "large";
}

/** A single button inside an `actions` cell. */
export interface DataGridAction {
  /** Text, an element, or the legacy `{ __html }` shape. */
  label?: ReactNode | { __html: string };
  /** `edit` and `delete` map to the matching Scale icons. */
  iconName?: string;
  tooltip?: string;
  href?: string;
  target?: string;
  rel?: string;
  variant?: "primary" | "secondary" | "secondary-white" | "ghost";
  size?: "small" | "large";
  iconOnly?: boolean;
  disabled?: boolean;
  /** Accessible name for icon-only buttons. */
  innerAriaLabel?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
}

/**
 * Column definition. Keys mirror the upstream field options; the cell-specific
 * keys are grouped by the cell type that reads them.
 */
export interface DataGridField {
  type?: DataGridCellType;
  label?: string;
  visible?: boolean;
  sortable?: boolean;
  sortDirection?: DataGridSortDirection;
  sortBy?: DataGridSortBy;
  /** Sort this column on first render. */
  presort?: boolean;
  presortDirection?: "ascending" | "descending";
  /** Use this column as the mobile card title. */
  mobileTitle?: boolean;
  resizable?: boolean;
  /** Pixel width, or `"auto"` to measure the longest content. */
  width?: number | "auto";
  minWidth?: number;
  maxWidth?: number;
  /** Share of the leftover width; unset columns split the remainder. */
  stretchWeight?: number;
  textAlign?: DataGridTextAlign;

  /* text */
  /** Typography variant for text cells, e.g. `body`, `h6`. */
  variant?: string;
  editable?: boolean;
  iconPrefix?: string;
  iconSuffix?: string;
  iconPrefixAccessibilityTitle?: string;
  iconSuffixAccessibilityTitle?: string;
  textFieldProps?: Record<string, unknown>;

  /* checkbox */
  /** `switch` renders a switch instead of a checkbox. */
  /* graph */
  /** `bar` renders a bar track, `progress` a circular indicator. */
  style?: "checkbox" | "switch" | "bar" | "progress";

  /* select */
  options?: string[];

  /* html */
  /** `inline` renders the node in the cell, anything else nests it in a row. */
  display?: "inline" | "nested";

  /* number */
  precision?: number;
  decimalSymbol?: string;
  groupSymbol?: string;
  prefix?: string;
  suffix?: string;

  /* date */
  /** Input format used when sorting (upstream passed it to date-fns). */
  format?: string;

  /* graph */
  min?: number;
  max?: number;

  [key: string]: unknown;
}

/** One row is a plain array of cell contents, exactly like upstream. */
export type DataGridRow = unknown[];

export interface DataGridLocalization {
  sortBy: string;
  toggle: string;
  select: string;
  tableOptions: string;
  expand?: string;
  collapse?: string;
  /** Shown when the grid is configured but has no rows (port addition). */
  empty?: string;
  /** Shown when rows are selected (port addition, defaults to English). */
  selectedRows?: (count: number) => string;
}

export interface DataGridSortDetail {
  rows: DataGridRow[];
  type: DataGridCellType;
  sortDirection: DataGridSortDirection;
  columnIndex: number;
}

export interface DataGridEditDetail {
  rows: DataGridRow[];
  rowIndex: number;
  columnIndex: number;
  value: unknown;
}

/**
 * The blueprint pages assign `grid.fields` / `grid.rows` through a ref, so the
 * handle keeps the upstream imperative surface while the component also accepts
 * the same data as props.
 */
export interface ScaleDataGridHandle {
  fields: DataGridField[];
  rows: DataGridRow[];
  readonly selection: DataGridRow[];
  readonly element: HTMLDivElement | null;
  /** Re-measure auto column widths and the stretch distribution. */
  refresh: () => void;
  /** Clear the active sort and restore the input order. */
  resetSort: () => void;
}

export interface ScaleDataGridProps {
  fields?: DataGridField[];
  rows?: DataGridRow[];
  /** Rows per page; `Infinity` disables pagination (upstream default). */
  pageSize?: number;
  heading?: string;
  hideBorder?: boolean;
  hideHeader?: boolean;
  hideInfo?: boolean;
  hideMenu?: boolean;
  numbered?: boolean;
  selectable?: boolean;
  /** Controlled selection: the selected rows themselves. */
  selection?: DataGridRow[];
  shadeAlternate?: boolean;
  freezeHeader?: boolean;
  /** Fixed height of the scroll container, e.g. `400px`. */
  height?: string;
  visible?: boolean;
  /** Extra entries appended to the table options menu. */
  menu?: ReactNode;
  sortableColumnTitle?: string;
  localization?: DataGridLocalization;
  /** Label used by the empty state; overrides `localization.empty`. */
  emptyText?: string;
  className?: string;
  children?: ReactNode;
  /** Forwarded to the root element, like the upstream host attributes. */
  id?: string;
  style?: CSSProperties;
  onSort?: (detail: DataGridSortDetail) => void;
  onEdit?: (detail: DataGridEditDetail) => void;
  onSelectionChange?: (selection: DataGridRow[]) => void;
}

/* ------------------------------------------------------------------------- *
 * Internal model
 * ------------------------------------------------------------------------- */

export interface InternalField extends DataGridField {
  type: DataGridCellType;
  label: string;
  visible: boolean;
  sortable: boolean;
  sortBy: DataGridSortBy;
  resizable: boolean;
  width: number | "auto";
  minWidth: number;
  maxWidth: number;
  textAlign: DataGridTextAlign;
  sortDirection: DataGridSortDirection;
  stretchWidth: number;
}

/** Options a cell type can seed the field defaults with. */
export interface CellDefaults {
  maxWidth?: number;
  minWidth?: number;
  resizable?: boolean;
  sortable?: boolean;
  sortBy?: DataGridSortBy;
  textAlign?: DataGridTextAlign;
  visible?: boolean;
  width?: number | "auto";
}

export interface CellRenderContext {
  field: InternalField;
  content: unknown;
  rowIndex: number;
  columnIndex: number;
  isAutoWidthCheck: boolean;
  /** The grid is rendering its stacked mobile card layout. */
  isMobile: boolean;
  localization?: DataGridLocalization;
  /** Commit an edited value back onto the row. */
  onEdit: (value: unknown, rowIndex: number, columnIndex: number) => void;
  /** Re-render the grid (html cell expand/collapse). */
  onInvalidate: () => void;
}

export interface CellDefinition {
  defaults?: CellDefaults;
  getLongestContent?: (args: {
    rows: DataGridRow[];
    columnIndex: number;
    field: InternalField;
  }) => unknown;
  render: (context: CellRenderContext) => ReactNode;
}
