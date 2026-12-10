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
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type TouchEvent as ReactTouchEvent,
} from "react";
import { ScaleIcon } from "../icons";
import { cn } from "../shared/cn";
import {
  CELL_DEFAULTS,
  CELL_TYPES,
  DEFAULT_CELL_TYPE,
  DomNode,
  cellSortText,
  parseDateValue,
} from "./cells";
import { GridCheckbox } from "./GridCheckbox";
import { GridMenu } from "./GridMenu";
import { GridPagination } from "./GridPagination";
import type {
  DataGridCellType,
  DataGridEditDetail,
  DataGridField,
  DataGridLocalization,
  DataGridRow,
  DataGridSortDetail,
  DataGridSortDirection,
  InternalField,
  ScaleDataGridHandle,
  ScaleDataGridProps,
} from "./types";
import "./DataGrid.css";

/* ------------------------------------------------------------------------- *
 * Working state
 * ------------------------------------------------------------------------- */

interface GridState {
  /** Working copy of the fields; width, visibility and sort state live here. */
  fields: InternalField[];
  /** Rows in their current (sorted) order. */
  rows: DataGridRow[];
  /** Rows in the order they were handed in, used to reset sorting. */
  original: DataGridRow[];
  selected: Set<DataGridRow>;
  /** Column index of the active sort, -1 when unsorted. */
  activeSortIndex: number;
  paginationStart: number;
  /** "measure" renders the hidden auto-width probe instead of the table. */
  phase: "measure" | "render";
  isMobile: boolean;
  mobileTitleIndex: number;
  isSortable: boolean;
  numberColumnWidth: number;
  selectionColumnWidth: number;
  /** Width handed to nested (html) rows so they match the scrollable content. */
  contentWidth: number;
  lastContainerWidth: number;
  needsColumnResize: boolean;
  /** Set when the configuration cannot render (unknown type, ragged rows). */
  invalid: boolean;
  /** Identity of the last consumed inputs, so prop changes rebuild the model. */
  sourceFields?: DataGridField[];
  sourceRows?: DataGridRow[];
  sourceSelection?: DataGridRow[];
}

function createState(): GridState {
  return {
    fields: [],
    rows: [],
    original: [],
    selected: new Set<DataGridRow>(),
    activeSortIndex: -1,
    paginationStart: 0,
    phase: "render",
    isMobile: false,
    mobileTitleIndex: -1,
    isSortable: false,
    numberColumnWidth: 0,
    selectionColumnWidth: 22,
    contentWidth: 100,
    lastContainerWidth: 100,
    needsColumnResize: false,
    invalid: false,
  };
}

/** Resolves one field definition against the cell type defaults. */
function resolveField(field: DataGridField): InternalField {
  const type = (field.type ?? DEFAULT_CELL_TYPE) as DataGridCellType;
  const defaults = CELL_TYPES[type]?.defaults ?? {};

  return {
    ...field,
    type,
    label: field.label ?? "",
    visible: field.visible ?? defaults.visible ?? CELL_DEFAULTS.visible,
    sortable: field.sortable ?? defaults.sortable ?? CELL_DEFAULTS.sortable,
    sortBy: field.sortBy ?? defaults.sortBy ?? CELL_DEFAULTS.sortBy,
    resizable: field.resizable ?? defaults.resizable ?? CELL_DEFAULTS.resizable,
    width: field.width ?? defaults.width ?? CELL_DEFAULTS.width,
    minWidth: field.minWidth ?? defaults.minWidth ?? CELL_DEFAULTS.minWidth,
    maxWidth: field.maxWidth ?? defaults.maxWidth ?? CELL_DEFAULTS.maxWidth,
    textAlign: field.textAlign ?? defaults.textAlign ?? CELL_DEFAULTS.textAlign,
    sortDirection: "none",
    stretchWidth: 0,
  };
}

/**
 * Rebuilds the working field list; this is the moment Stencil's @Watch on
 * `fields` ran upstream.
 */
function rebuildFields(state: GridState, source: DataGridField[] | undefined) {
  const fields = (source ?? []).map(resolveField);
  state.fields = fields;
  state.invalid = fields.some((field) => !CELL_TYPES[field.type]);
  state.mobileTitleIndex = fields.findIndex((field) => Boolean(field.mobileTitle));
  state.isSortable = fields.some((field) => field.sortable);
  state.activeSortIndex = -1;
  state.phase = fields.some((field) => field.visible && field.width === "auto")
    ? "measure"
    : "render";
  state.needsColumnResize = true;
  revalidate(state);
}

/** Rebuilds the working rows, resetting selection and the sort order. */
function rebuildRows(state: GridState, source: DataGridRow[] | undefined) {
  const rows = source ?? [];
  state.original = rows.slice();
  state.rows = rows.slice();
  state.selected = new Set<DataGridRow>();
  state.activeSortIndex = -1;
  state.paginationStart = 0;
  state.numberColumnWidth = String(Math.max(rows.length, 1)).length * 9;
  state.phase = state.fields.some((field) => field.visible && field.width === "auto")
    ? "measure"
    : "render";
  state.needsColumnResize = true;
  revalidate(state);
}

/** Marks the configuration invalid when it cannot be rendered. */
function revalidate(state: GridState) {
  if (state.fields.some((field) => !CELL_TYPES[field.type])) {
    state.invalid = true;
    return;
  }
  if (state.rows.some((row) => row.length !== state.fields.length)) {
    state.invalid = true;
  }
}

/* ------------------------------------------------------------------------- *
 * Component
 * ------------------------------------------------------------------------- */

export const ScaleDataGrid = forwardRef<ScaleDataGridHandle, ScaleDataGridProps>(
  function ScaleDataGrid(props, ref) {
    const {
      fields: fieldsProp,
      rows: rowsProp,
      pageSize = Infinity,
      heading = "",
      hideBorder = false,
      hideHeader = false,
      hideInfo = false,
      hideMenu = false,
      numbered = false,
      selectable = false,
      selection: selectionProp,
      shadeAlternate = true,
      freezeHeader = false,
      height,
      visible = true,
      menu,
      sortableColumnTitle = "Activate to sort column",
      localization,
      emptyText,
      className,
      children,
      onSort,
      onEdit,
      onSelectionChange,
      id,
      style,
    } = props;

    const stateRef = useRef<GridState>(null as unknown as GridState);
    if (stateRef.current === null) {
      stateRef.current = createState();
    }
    const state = stateRef.current;

    const [, bumpState] = useReducer((value: number) => value + 1, 0);
    const bump = useCallback(() => bumpState(), [bumpState]);

    /* Imperative input path used by the blueprint pages (grid.rows = ...). */
    const [override, setOverride] = useState<{
      fields?: DataGridField[];
      rows?: DataGridRow[];
    }>({});
    const fieldsSource = fieldsProp ?? override.fields;
    const rowsSource = rowsProp ?? override.rows;

    const mainRef = useRef<HTMLDivElement>(null);
    const rootRef = useRef<HTMLDivElement>(null);
    const measureRef = useRef<HTMLTableElement>(null);

    /* Inputs are consumed while rendering so the first paint already has data. */
    if (state.sourceFields !== fieldsSource) {
      state.sourceFields = fieldsSource;
      rebuildFields(state, fieldsSource);
    }
    if (state.sourceRows !== rowsSource) {
      state.sourceRows = rowsSource;
      rebuildRows(state, rowsSource);
    }
    if (selectionProp && state.sourceSelection !== selectionProp) {
      state.sourceSelection = selectionProp;
      state.selected = new Set(selectionProp);
    }

    const { fields, rows } = state;

    /* ---------------------------------------------------------------- *
     * Pagination
     * ---------------------------------------------------------------- */
    const finitePageSize = Number.isFinite(pageSize) && pageSize > 0;
    const safePageSize = finitePageSize ? (pageSize as number) : rows.length || 1;
    const lastStart = finitePageSize
      ? Math.max(
          0,
          Math.floor(Math.max(rows.length - 1, 0) / safePageSize) * safePageSize
        )
      : 0;
    if (state.paginationStart > lastStart) {
      state.paginationStart = lastStart;
    }
    const start = state.paginationStart;
    const end = finitePageSize ? Math.min(rows.length, start + safePageSize) : rows.length;
    const isPagination = finitePageSize && safePageSize <= rows.length - 1;

    const selectedRows = rows.filter((row) => state.selected.has(row));
    const hasData = rows.length > 0 && fields.length > 0 && !state.invalid;

    /* ---------------------------------------------------------------- *
     * Selection
     * ---------------------------------------------------------------- */
    const emitSelection = () => {
      if (!onSelectionChange) {
        return;
      }
      onSelectionChange(state.rows.filter((row) => state.selected.has(row)));
    };

    const toggleRowSelect = (row: DataGridRow, checked: boolean) => {
      if (checked) {
        state.selected.add(row);
      } else {
        state.selected.delete(row);
      }
      bump();
      emitSelection();
    };

    const toggleSelectAll = (checked: boolean) => {
      state.rows.forEach((row) => {
        if (checked) {
          state.selected.add(row);
        } else {
          state.selected.delete(row);
        }
      });
      bump();
      emitSelection();
    };

    /* ---------------------------------------------------------------- *
     * Sorting
     * ---------------------------------------------------------------- */
    const compareText = (
      direction: DataGridSortDirection,
      left: string,
      right: string
    ) =>
      direction === "ascending"
        ? left < right
          ? -1
          : left > right
            ? 1
            : 0
        : left > right
          ? -1
          : left < right
            ? 1
            : 0;

    const sortTable = (
      direction: DataGridSortDirection,
      field: InternalField,
      columnIndex: number,
      emit = true
    ) => {
      if (direction === "none") {
        state.rows = state.original.slice();
      } else if (field.type === "date" && field.format) {
        const format = field.format as string;
        state.rows = state.rows.slice().sort((a, b) => {
          const left = parseDateValue(a[columnIndex], format);
          const right = parseDateValue(b[columnIndex], format);
          if (Number.isNaN(left) || Number.isNaN(right)) {
            return compareText(
              direction,
              cellSortText(a[columnIndex]),
              cellSortText(b[columnIndex])
            );
          }
          return direction === "ascending" ? left - right : right - left;
        });
      } else {
        const sortBy =
          field.sortBy ??
          CELL_TYPES[field.type]?.defaults?.sortBy ??
          CELL_DEFAULTS.sortBy;

        if (sortBy === "number") {
          state.rows = state.rows.slice().sort((a, b) =>
            direction === "ascending"
              ? Number(a[columnIndex]) - Number(b[columnIndex])
              : Number(b[columnIndex]) - Number(a[columnIndex])
          );
        } else {
          state.rows = state.rows
            .slice()
            .sort((a, b) =>
              compareText(
                direction,
                cellSortText(a[columnIndex]),
                cellSortText(b[columnIndex])
              )
            );
        }
      }

      bump();

      if (emit && onSort) {
        const detail: DataGridSortDetail = {
          rows: state.rows,
          type: field.type,
          sortDirection: direction,
          columnIndex,
        };
        onSort(detail);
      }
    };

    const toggleSort = (columnIndex: number) => {
      const field = state.fields[columnIndex];
      if (!field || !field.sortable) {
        return;
      }

      if (state.activeSortIndex > -1 && state.activeSortIndex !== columnIndex) {
        state.fields[state.activeSortIndex].sortDirection = "none";
      }
      state.activeSortIndex = columnIndex;

      const next: DataGridSortDirection =
        field.sortDirection === "none"
          ? "ascending"
          : field.sortDirection === "ascending"
            ? "descending"
            : "none";
      field.sortDirection = next;
      sortTable(next, field, columnIndex);
    };

    const toggleVisibility = (columnIndex: number) => {
      const field = state.fields[columnIndex];
      if (!field) {
        return;
      }
      field.visible = !field.visible;
      state.needsColumnResize = true;
      bump();
    };

    const handleCellEdit = (value: unknown, rowIndex: number, columnIndex: number) => {
      const row = state.rows[rowIndex];
      if (row) {
        row[columnIndex] = value;
      }
      bump();
      if (onEdit) {
        const detail: DataGridEditDetail = {
          rows: state.rows,
          rowIndex,
          columnIndex,
          value,
        };
        onEdit(detail);
      }
    };

    /* ---------------------------------------------------------------- *
     * Column widths
     * ---------------------------------------------------------------- */
    const optionsRef = useRef({ numbered, selectable });
    optionsRef.current = { numbered, selectable };

    /** Reads the hidden probe table and commits the measured widths. */
    const measureAutoWidths = useCallback((): boolean => {
      const table = measureRef.current;
      if (!table) {
        return false;
      }
      const cells = table.querySelectorAll<HTMLElement>("td[data-columnindex]");
      if (!cells.length) {
        return false;
      }
      let visible = false;
      const measured: Array<[number, number]> = [];

      cells.forEach((cell) => {
        if (!visible && cell.offsetParent !== null) {
          visible = true;
        }
        if (!visible) {
          return;
        }
        measured.push([Number(cell.dataset.columnindex), cell.clientWidth]);
      });

      if (!visible) {
        return false;
      }

      const current = stateRef.current;
      measured.forEach(([columnIndex, width]) => {
        const field = current.fields[columnIndex];
        if (field) {
          field.width = width;
        }
      });
      return true;
    }, []);

    /** Distributes the leftover width over the visible columns. */
    const applyStretch = useCallback(() => {
      const current = stateRef.current;
      const main = mainRef.current;
      if (!main) {
        return;
      }

      const mainWidth = main.offsetWidth;
      if (!mainWidth) {
        return;
      }
      const mobile = mainWidth <= 500;
      let dirty = false;

      if (current.isMobile !== mobile) {
        current.isMobile = mobile;
        current.needsColumnResize = true;
        dirty = true;
      }

      const containerWidth = mainWidth - 2;
      if (
        current.lastContainerWidth === containerWidth &&
        !current.needsColumnResize
      ) {
        if (dirty) {
          bump();
        }
        return;
      }

      current.lastContainerWidth = containerWidth;
      current.needsColumnResize = false;

      if (mobile) {
        current.contentWidth = containerWidth;
        if (dirty) {
          bump();
        }
        return;
      }

      let target = 8;
      if (optionsRef.current.numbered) {
        target += current.numberColumnWidth + 32;
      }
      if (optionsRef.current.selectable) {
        target += current.selectionColumnWidth + 32;
        if (optionsRef.current.numbered) {
          target -= 16;
        }
      }

      const visibleFields = current.fields.filter((field) => field.visible);
      visibleFields.forEach((field) => {
        target += (typeof field.width === "number" ? field.width : 0) + 32;
      });

      current.contentWidth = Math.max(target, containerWidth);

      const diff = containerWidth - target;
      if (diff <= 0) {
        visibleFields.forEach((field) => {
          if (field.stretchWidth !== 0) {
            field.stretchWidth = 0;
            dirty = true;
          }
        });
      } else {
        let setWeight = 0;
        let unsetCount = 0;
        visibleFields.forEach((field) => {
          if (typeof field.stretchWeight === "number") {
            setWeight += field.stretchWeight;
          } else {
            unsetCount += 1;
          }
        });

        const remainder = Math.max(0, 1 - setWeight);
        const divisor = Math.max(1, setWeight);

        visibleFields.forEach((field) => {
          let weight = 0;
          if (typeof field.stretchWeight === "number") {
            weight = field.stretchWeight / divisor;
          } else if (remainder > 0) {
            weight = remainder / unsetCount;
          }
          const next = diff * weight;
          if (Math.abs(next - field.stretchWidth) > 0.5) {
            field.stretchWidth = next;
            dirty = true;
          }
        });
      }

      if (dirty) {
        bump();
      }
    }, [bump]);

    /* ---------------------------------------------------------------- *
     * Divider dragging
     * ---------------------------------------------------------------- */
    const dragRef = useRef<{
      el: HTMLElement;
      downX: number;
      index: number;
      width: number;
      min: number;
      max: number;
      interactiveWidth: number;
    } | null>(null);

    const onDividerMove = useCallback((event: MouseEvent | TouchEvent) => {
      const drag = dragRef.current;
      if (!drag) {
        return;
      }
      const x =
        "changedTouches" in event && event.changedTouches.length
          ? event.changedTouches[0].pageX
          : "touches" in event && event.touches.length
            ? event.touches[0].pageX
            : (event as MouseEvent).clientX;
      const next = Math.min(
        drag.max,
        Math.max(drag.min, drag.width + (x - drag.downX))
      );
      drag.interactiveWidth = next;
      drag.el.style.transform = "translateX(" + (next - drag.width) + "px)";
    }, []);

    const onDividerUp = useCallback(() => {
      const drag = dragRef.current;
      dragRef.current = null;
      window.removeEventListener("mousemove", onDividerMove);
      window.removeEventListener("touchmove", onDividerMove);
      window.removeEventListener("mouseup", onDividerUp);
      window.removeEventListener("touchend", onDividerUp);
      if (!drag) {
        return;
      }
      if (drag.interactiveWidth) {
        const field = stateRef.current.fields[drag.index];
        if (field) {
          field.width = drag.interactiveWidth;
        }
      }
      drag.el.style.transform = "translateX(0px)";
      stateRef.current.needsColumnResize = true;
      bump();
    }, [bump, onDividerMove]);

    const onDividerDown = (
      event: ReactMouseEvent<HTMLElement> | ReactTouchEvent<HTMLElement>,
      columnIndex: number
    ) => {
      const el = event.currentTarget;
      const dataset = el.dataset;
      if (event.cancelable) {
        event.preventDefault();
      }
      const x =
        "changedTouches" in event && event.changedTouches.length
          ? event.changedTouches[0].pageX
          : "touches" in event && event.touches.length
            ? event.touches[0].pageX
            : (event as ReactMouseEvent<HTMLElement>).clientX;

      dragRef.current = {
        el,
        downX: x,
        index: columnIndex,
        width: Number(dataset.width),
        min: Number(dataset.min),
        max: Number(dataset.max),
        interactiveWidth: 0,
      };

      window.addEventListener("mousemove", onDividerMove);
      window.addEventListener("touchmove", onDividerMove);
      window.addEventListener("mouseup", onDividerUp);
      window.addEventListener("touchend", onDividerUp);
    };

    useEffect(
      () => () => {
        window.removeEventListener("mousemove", onDividerMove);
        window.removeEventListener("touchmove", onDividerMove);
        window.removeEventListener("mouseup", onDividerUp);
        window.removeEventListener("touchend", onDividerUp);
      },
      [onDividerMove, onDividerUp]
    );

    /* ---------------------------------------------------------------- *
     * Measurements
     * ---------------------------------------------------------------- */
    useLayoutEffect(() => {
      const current = stateRef.current;
      if (current.phase === "measure") {
        if (measureAutoWidths()) {
          current.phase = "render";
          current.needsColumnResize = true;
          bump();
        }
        return;
      }
      applyStretch();
    });

    useEffect(() => {
      const main = mainRef.current;
      if (!main || typeof ResizeObserver === "undefined") {
        return;
      }
      const observer = new ResizeObserver(() => {
        if (main.offsetParent === null) {
          return;
        }
        applyStretch();
      });
      observer.observe(main);
      return () => observer.disconnect();
    }, [applyStretch]);

    /* ---------------------------------------------------------------- *
     * Imperative handle
     * ---------------------------------------------------------------- */
    const refresh = useCallback(() => {
      const current = stateRef.current;
      current.phase = current.fields.some(
        (field) => field.visible && field.width === "auto"
      )
        ? "measure"
        : "render";
      current.needsColumnResize = true;
      bump();
    }, [bump]);

    const resetSort = useCallback(() => {
      const current = stateRef.current;
      current.fields.forEach((field) => {
        field.sortDirection = "none";
      });
      current.activeSortIndex = -1;
      current.rows = current.original.slice();
      current.paginationStart = 0;
      bump();
    }, [bump]);

    useImperativeHandle(
      ref,
      () => ({
        get fields() {
          return stateRef.current.fields;
        },
        set fields(next: DataGridField[]) {
          setOverride((previous) => ({ ...previous, fields: next }));
        },
        get rows() {
          return stateRef.current.rows;
        },
        set rows(next: DataGridRow[]) {
          setOverride((previous) => ({ ...previous, rows: next }));
        },
        get selection() {
          const current = stateRef.current;
          return current.rows.filter((row) => current.selected.has(row));
        },
        get element() {
          return rootRef.current;
        },
        refresh,
        resetSort,
      }),
      [refresh, resetSort]
    );

    /* ---------------------------------------------------------------- *
     * Render helpers
     * ---------------------------------------------------------------- */
    const isMobile = state.isMobile;

    const widthStyle = (field: InternalField) =>
      field.width === "auto"
        ? "auto"
        : "calc(" + field.width + "px + " + field.stretchWidth + "px)";

    const renderCell = (
      field: InternalField,
      content: unknown,
      rowIndex: number,
      columnIndex: number,
      isAutoWidthCheck = false
    ) => {
      const cell = CELL_TYPES[field.type] ?? CELL_TYPES[DEFAULT_CELL_TYPE];
      return cell.render({
        field,
        content,
        rowIndex,
        columnIndex,
        isAutoWidthCheck,
        isMobile: state.isMobile,
        localization,
        onEdit: handleCellEdit,
        onInvalidate: bump,
      });
    };

    const renderMeasureTable = () => {
      const autoColumns = fields
        .map((field, index) => ({ field, index }))
        .filter(({ field }) => field.visible && field.width === "auto");

      return (
        <table
          ref={measureRef}
          className="data-grid__auto-width-check data-grid__table border-collapse opacity-0 [border-spacing:0]"
          aria-hidden="true"
        >
          <tbody>
            <tr className="tbody__row block">
              {autoColumns.map(({ field, index }) => {
                const cell = CELL_TYPES[field.type] ?? CELL_TYPES[DEFAULT_CELL_TYPE];
                const getLongestContent =
                  cell.getLongestContent ??
                  ((args: { rows: DataGridRow[]; columnIndex: number }) => {
                    let longest: unknown;
                    let longestLength = 0;
                    args.rows.forEach((row) => {
                      const value = row[args.columnIndex];
                      const length =
                        value === null || value === undefined
                          ? 0
                          : String(value).length;
                      if (length > longestLength) {
                        longest = value;
                        longestLength = length;
                      }
                    });
                    return longest;
                  });

                const content = getLongestContent({
                  rows: state.rows,
                  columnIndex: index,
                  field,
                });

                return (
                  <td
                    key={index}
                    data-columnindex={index}
                    className="tbody__cell m-2 inline-block overflow-hidden p-0"
                    style={{ width: "auto" }}
                  >
                    {renderCell(field, content, 0, index, true)}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      );
    };

    const renderHead = () => {
      const theadBase =
        "thead whitespace-nowrap border-b border-[var(--telekom-color-ui-faint)]";
      // Mobile hides the whole header (cards carry their own labels); hideHeader
      // keeps it in the accessibility tree but off screen, like upstream.
      const theadClass = isMobile
        ? cn(theadBase, "hidden")
        : hideHeader
          ? cn(theadBase, "sr-only")
          : freezeHeader
            ? cn(
                theadBase,
                "sticky top-0 z-30 block bg-[var(--telekom-color-background-canvas)]"
              )
            : cn(
                theadBase,
                "relative z-[1] block bg-[var(--telekom-color-ui-state-fill-standard)]"
              );

      const headerCell = (first: boolean) =>
        cn(
          "thead__cell relative inline-flex h-[var(--telekom-spacing-composition-space-10)] items-center py-0 select-none",
          "text-[color:var(--telekom-color-text-and-icon-additional)]",
          first
            ? "pl-[var(--telekom-spacing-composition-space-08)]"
            : "pl-[var(--telekom-spacing-composition-space-06)]",
          "pr-[var(--telekom-spacing-composition-space-06)]"
        );

      const children: ReactNode[] = [];
      let firstCell = true;

      if (numbered) {
        children.push(
          <th
            key="numbered"
            role="columnheader"
            className={cn(headerCell(firstCell), "thead__cell--numbered justify-end")}
            style={{ width: state.numberColumnWidth }}
          >
            <span className="scl-body">#</span>
          </th>
        );
        firstCell = false;
      }

      if (selectable) {
        children.push(
          <th
            key="selection"
            role="columnheader"
            className={cn(
              headerCell(firstCell),
              "thead__cell--selection justify-center"
            )}
            style={{
              width: state.selectionColumnWidth,
              paddingLeft: numbered ? 0 : undefined,
            }}
            title="Select"
          >
            <GridCheckbox
              ariaLabel="Select"
              checked={selectedRows.length > 0}
              onCheckedChange={(checked) => toggleSelectAll(checked)}
            />
          </th>
        );
        firstCell = false;
      }

      fields.forEach((field, columnIndex) => {
        if (!field.visible) {
          return;
        }
        const first = firstCell;
        firstCell = false;
        const sortable = field.sortable;

        children.push(
          <th
            key={columnIndex}
            role="columnheader"
            data-type={field.type}
            aria-sort={sortable ? field.sortDirection : undefined}
            title={sortable ? sortableColumnTitle : undefined}
            tabIndex={sortable ? 0 : undefined}
            className={cn(
              headerCell(first),
              sortable &&
                "thead-sortable group cursor-pointer outline-none focus:shadow-[inset_0_0_0_var(--telekom-spacing-composition-space-02)_var(--telekom-color-functional-focus-standard)]"
            )}
            style={{
              width: widthStyle(field),
              justifyContent: field.textAlign,
            }}
            onClick={
              sortable
                ? (event) => {
                    if ((event.target as HTMLElement).closest(".thead__divider")) {
                      return;
                    }
                    toggleSort(columnIndex);
                  }
                : undefined
            }
            onKeyDown={
              sortable
                ? (event: ReactKeyboardEvent<HTMLTableCellElement>) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      toggleSort(columnIndex);
                    }
                  }
                : undefined
            }
          >
            <div className="thead__title flex w-full text-[color:var(--telekom-color-text-and-icon-standard)]">
              <span className="thead__text relative block overflow-hidden text-ellipsis text-[length:var(--telekom-typography-font-size-small)] leading-[var(--telekom-typography-line-spacing-standard)]">
                {field.label}
              </span>
              {sortable && field.sortDirection === "ascending" ? (
                <ScaleIcon
                  name="content-sort-indicator-up"
                  size={16}
                  hostClassName="thead__arrow-top inline-flex group-hover:text-[color:var(--telekom-color-text-and-icon-primary-hovered)]"
                />
              ) : null}
              {sortable && field.sortDirection === "descending" ? (
                <ScaleIcon
                  name="content-sort-indicator-down"
                  size={16}
                  hostClassName="thead__arrow-bottom inline-flex group-hover:text-[color:var(--telekom-color-text-and-icon-primary-hovered)]"
                />
              ) : null}
            </div>

            {field.resizable ? (
              <div
                className="thead__divider absolute -right-[var(--telekom-spacing-composition-space-04)] bottom-0 z-[1] box-border h-[13px] cursor-col-resize px-[var(--telekom-spacing-composition-space-04)] pt-[19px] pb-0"
                data-index={columnIndex}
                data-width={typeof field.width === "number" ? field.width : 0}
                data-min={field.minWidth}
                data-max={field.maxWidth}
                aria-hidden="true"
                onMouseDown={(event) => onDividerDown(event, columnIndex)}
                onTouchStart={(event) => onDividerDown(event, columnIndex)}
              >
                <div className="thead__divider-line pointer-events-none h-full w-px bg-[var(--telekom-color-ui-faint)]" />
              </div>
            ) : null}
          </th>
        );
      });

      return (
        <thead className={theadClass} role="rowgroup">
          <tr className="thead__row" role="row">
            {children}
          </tr>
        </thead>
      );
    };

    const renderBody = () => {
      const columnCount =
        fields.filter((field) => field.visible).length +
        (numbered ? 1 : 0) +
        (selectable ? 1 : 0);

      const bodyCell = (first: boolean) =>
        cn(
          "tbody__cell inline-flex overflow-hidden mt-2 mr-2 mb-2 p-2",
          first
            ? "ml-[var(--telekom-spacing-composition-space-06)]"
            : "ml-2"
        );

      const bodyRows: ReactNode[] = [];

      for (let rowIndex = start; rowIndex < end; rowIndex += 1) {
        const row = rows[rowIndex];
        const inPageIndex = rowIndex - start;
        const shaded = !isMobile && shadeAlternate && inPageIndex % 2 === 1;

        const rowClass = isMobile
          ? cn(
              "tbody__row relative block whitespace-normal",
              "mb-[var(--telekom-spacing-composition-space-04)]",
              "rounded-[var(--telekom-radius-standard)] border border-[var(--telekom-color-ui-faint)]",
              "bg-[var(--telekom-color-background-surface)] p-[var(--telekom-spacing-composition-space-08)]"
            )
          : cn(
              "tbody__row block whitespace-nowrap",
              shaded && "bg-[var(--telekom-color-background-surface-subtle)]"
            );

        const cellClass = isMobile
          ? cn(
              "tbody__cell m-0 flex min-h-[var(--telekom-spacing-composition-space-08)] items-center",
              "overflow-y-auto overflow-x-hidden px-0 py-[5px]",
              "leading-[var(--telekom-spacing-composition-space-08)]"
            )
          : undefined;

        const labelClass = isMobile
          ? "tbody__mobile-label block w-[100px] shrink-0 text-[length:var(--telekom-typography-font-size-small)] font-[number:var(--telekom-typography-font-weight-medium)] text-[color:var(--telekom-color-text-and-icon-additional)]"
          : "tbody__mobile-label hidden";

        const nested: HTMLElement[] = [];
        const cells: ReactNode[] = [];
        let firstCell = true;

        row.forEach((cellContent, columnIndex) => {
          const field = fields[columnIndex];
          if (!field || !field.visible) {
            return;
          }

          if (
            field.type === "html" &&
            field.display !== "inline" &&
            cellContent &&
            (cellContent as { isExpanded?: boolean }).isExpanded
          ) {
            nested.push(cellContent as HTMLElement);
          }

          const first = firstCell;
          firstCell = false;

          cells.push(
            <td
              key={columnIndex}
              role="cell"
              className={cn(
                isMobile ? cellClass : bodyCell(first),
                field.mobileTitle && "tbody__cell--used-as-mobile-title",
                isMobile && field.mobileTitle && "hidden"
              )}
              style={isMobile ? undefined : { width: widthStyle(field) }}
            >
              <div className={labelClass}>{field.label}</div>
              {renderCell(field, cellContent, rowIndex, columnIndex)}
            </td>
          );
        });

        const cellsWithControls: ReactNode[] = [];

        if (numbered) {
          cellsWithControls.push(
            <td
              key="numbered"
              role="cell"
              className={
                isMobile
                  ? "tbody__cell--numbered absolute top-[19px] right-[56px] text-right"
                  : cn(bodyCell(firstCell), "tbody__cell--numbered text-right")
              }
              style={isMobile ? undefined : { width: state.numberColumnWidth }}
            >
              <p className="scl-body m-0">{rowIndex + 1}</p>
            </td>
          );
          if (firstCell) {
            firstCell = false;
          }
        }

        if (selectable) {
          cellsWithControls.push(
            <td
              key="selection"
              role="cell"
              className={
                isMobile
                  ? "tbody__cell--selection absolute top-[19px] right-[12px] text-center"
                  : cn(bodyCell(firstCell), "tbody__cell--selection text-center")
              }
              style={isMobile ? undefined : { width: state.selectionColumnWidth }}
              title={String(row[0] ?? "")}
            >
              <GridCheckbox
                ariaLabel={"Select row " + (rowIndex + 1)}
                checked={state.selected.has(row)}
                onCheckedChange={(checked) => toggleRowSelect(row, checked)}
              />
            </td>
          );
          if (firstCell) {
            firstCell = false;
          }
        }

        bodyRows.push(
          <tr key={"row-" + rowIndex} className={rowClass} role="row">
            <th
              role="rowheader"
              scope="row"
              className={cn(
                "tbody__mobile-title scl-h5 m-0 text-left",
                isMobile ? "block" : "hidden"
              )}
            >
              {state.mobileTitleIndex === -1
                ? String.fromCharCode(160)
                : (row[state.mobileTitleIndex] as ReactNode)}
            </th>
            {cellsWithControls}
            {cells}
          </tr>
        );

        if (nested.length) {
          bodyRows.push(
            <tr
              key={"nested-" + rowIndex}
              className={cn(
                "tbody__nested m-0 whitespace-nowrap p-0",
                shaded && "bg-[var(--telekom-color-background-surface-subtle)]"
              )}
              role="row"
              style={{
                width: isMobile ? undefined : state.contentWidth,
                display: "block",
              }}
            >
              <td
                role="cell"
                colSpan={columnCount}
                className={
                  isMobile
                    ? "tbody__nested-cell m-0 mb-[var(--telekom-spacing-composition-space-04)] block p-0"
                    : "tbody__nested-cell m-0 block p-[var(--telekom-spacing-composition-space-06)]"
                }
              >
                {nested.map((node, index) => (
                  <DomNode key={index} node={node} />
                ))}
              </td>
            </tr>
          );
        }
      }

      return (
        <tbody className="tbody block" role="rowgroup">
          {bodyRows}
        </tbody>
      );
    };

    const renderTable = () => (
      <div
        className="data-grid__scroll-container overflow-auto"
        style={isMobile ? undefined : { height: height || "auto" }}
      >
        <table
          className={cn(
            "data-grid__table border-collapse [border-spacing:0]",
            isMobile && "block"
          )}
          role="table"
        >
          {renderHead()}
          {renderBody()}
        </table>
      </div>
    );

    const renderInfo = () => (
      <div
        className={cn(
          "info relative flex justify-center",
          isMobile
            ? "h-auto border-t-0 text-center"
            : "h-[44px] border-t border-[var(--telekom-color-ui-subtle)]"
        )}
      >
        {selectable && selectedRows.length > 0 ? (
          <div
            className={cn(
              "info__selection leading-[54px]",
              isMobile
                ? "relative left-0"
                : "absolute bottom-0 left-[var(--telekom-spacing-composition-space-08)]"
            )}
          >
            {localization?.selectedRows
              ? localization.selectedRows(selectedRows.length)
              : selectedRows.length +
                (selectedRows.length > 1 ? " rows selected" : " row selected")}
          </div>
        ) : null}
        {isPagination ? (
          <div
            className={cn(
              "info__pagination",
              hideBorder &&
                !isMobile &&
                "border-r border-b border-[var(--telekom-color-ui-subtle)]"
            )}
          >
            <GridPagination
              startElement={start}
              totalElements={rows.length}
              pageSize={safePageSize}
              hideBorder={!isMobile}
              onNavigate={(next) => {
                state.paginationStart = next;
                bump();
              }}
            />
          </div>
        ) : null}
      </div>
    );

    const gridClass = isMobile
      ? cn(
          "data-grid relative block overflow-hidden",
          "data-grid--mobile border-none bg-transparent",
          hideBorder && "data-grid--hide-border"
        )
      : cn(
          "data-grid relative block overflow-hidden",
          "data-grid--desktop rounded-[var(--telekom-radius-large)]",
          hideBorder
            ? "data-grid--hide-border border-none"
            : "border border-[var(--telekom-color-ui-faint)]",
          "bg-[var(--telekom-color-ui-state-fill-standard)]"
        );

    const childArray = Children.toArray(children);
    const isMenuSlot = (child: ReactNode) =>
      isValidElement<{ slot?: string }>(child) && child.props.slot === "menu";
    const menuSlot = childArray.filter(isMenuSlot);
    const bodySlot = childArray.filter((child) => !isMenuSlot(child));
    const menuContent: ReactNode =
      menu ?? (menuSlot.length ? menuSlot : undefined);

    return (
      <div
        ref={rootRef}
        id={id}
        style={style}
        className={cn(
          "scale-port scale-data-grid block",
          !visible && "hidden",
          className
        )}
      >
        <div
          ref={mainRef}
          className={cn(
            gridClass,
            shadeAlternate && "data-grid--shade-alternate",
            freezeHeader && "data-grid--freeze-header",
            hideMenu && "data-grid--hide-menu",
            !heading && "data-grid--no-heading"
          )}
        >
          <div
            className={cn(
              "data-grid__title-block flex items-center",
              hideMenu && !heading
                ? "min-h-0"
                : "min-h-[var(--telekom-spacing-composition-space-18)]",
              isMobile
                ? "px-0"
                : "pl-[var(--telekom-spacing-composition-space-08)] pr-[var(--telekom-spacing-composition-space-06)]"
            )}
          >
            {heading ? (
              <h4 className="data-grid__heading scl-h5 grow [font:var(--telekom-text-style-heading-5)]">
                {heading}
              </h4>
            ) : null}

            <div className="[&>*]:ml-[var(--telekom-spacing-composition-space-04)]">
              {bodySlot}
            </div>

            {hasData && !hideMenu ? (
              <div className="data-grid__settings-menu ml-[var(--telekom-spacing-composition-space-04)]">
                <GridMenu
                  fields={fields}
                  sortable={state.isSortable}
                  selectable={selectable}
                  localization={localization}
                  menuContent={menuContent}
                  onToggleSort={toggleSort}
                  onToggleVisibility={toggleVisibility}
                  onToggleSelectAll={() => toggleSelectAll(selectedRows.length === 0)}
                />
              </div>
            ) : null}
          </div>

          {hasData
            ? state.phase === "measure"
              ? renderMeasureTable()
              : renderTable()
            : null}

          {!hasData && !state.invalid && fields.length > 0 ? (
            <div className="data-grid__empty px-[var(--telekom-spacing-composition-space-08)] py-[var(--telekom-spacing-composition-space-06)] text-[length:var(--telekom-typography-font-size-small)] text-[color:var(--telekom-color-text-and-icon-additional)]">
              {emptyText ?? localization?.empty ?? "No data"}
            </div>
          ) : null}

          {hasData &&
          !hideInfo &&
          state.phase === "render" &&
          (selectable || isPagination)
            ? renderInfo()
            : null}
        </div>
      </div>
    );
  }
);

ScaleDataGrid.displayName = "ScaleDataGrid";

export type { DataGridLocalization };
