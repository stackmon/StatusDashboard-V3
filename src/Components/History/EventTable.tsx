import { ODSArrowRight } from "@telekom-ods/react-icons";
import {
  ODSTable,
  ODSTableBody,
  ODSTableHead,
  ODSTableHeadCell,
  ODSTableHeadRow,
  ODSTableRow,
  ODSTableRowCell,
} from "@telekom-ods/react-ui-kit";
import { useMemo, useState, type ReactNode } from "react";
import { Models } from "~/Services/Status.Models";

export interface IEventColumn {
  key: string;
  label: string;
  render: (event: Models.IEvent) => ReactNode;
  /** Value used when the user sorts by this column; omit to make it unsortable. */
  sortValue?: (event: Models.IEvent) => string | number;
  headClassName?: string;
  cellClassName?: string;
}

interface IEventTable {
  heading: string;
  events: Models.IEvent[];
  columns: IEventColumn[];
  /** localStorage key that remembers the page size for this page. */
  storageKey: string;
  defaultPageSize?: number;
  pageSizeOptions?: number[];
  emptyText?: string;
}

const DEFAULT_PAGE_SIZES = [10, 20, 50];

interface ISort {
  key: string;
  direction: "asc" | "desc";
}

function readPageSize(storageKey: string, fallback: number): number {
  const stored = localStorage.getItem(storageKey);
  const parsed = stored ? parseInt(stored, 10) : NaN;

  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

/**
 * The shared event table for History and Reviews. Both pages show the same
 * shape — an id, a few dates, region, service and a detail link — so the
 * sorting, pagination and page-size memory live here once.
 *
 * @author Aloento
 * @since 1.8.0
 * @version 1.0.0
 */
export function EventTable({
  heading,
  events,
  columns,
  storageKey,
  defaultPageSize = 20,
  pageSizeOptions = DEFAULT_PAGE_SIZES,
  emptyText = "No events match the current filters.",
}: IEventTable) {
  const [sort, setSort] = useState<ISort>();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(() => {
    const stored = readPageSize(storageKey, defaultPageSize);

    return pageSizeOptions.includes(stored) ? stored : defaultPageSize;
  });

  const sorted = useMemo(() => {
    if (!sort) return events;

    const column = columns.find(c => c.key === sort.key);

    if (!column?.sortValue) return events;

    const factor = sort.direction === "asc" ? 1 : -1;
    const value = column.sortValue;

    return [...events].sort((left, right) => {
      const a = value(left);
      const b = value(right);

      if (typeof a === "number" && typeof b === "number") {
        return (a - b) * factor;
      }

      return String(a).localeCompare(String(b)) * factor;
    });
  }, [events, columns, sort]);

  // Filtering can shrink the list under the current page; clamp instead of
  // rendering an empty table with a pagination footer that still says page 3.
  const lastPage = Math.max(0, Math.ceil(sorted.length / pageSize) - 1);
  const currentPage = Math.min(page, lastPage);

  const visible = useMemo(() => {
    const start = currentPage * pageSize;
    return sorted.slice(start, start + pageSize);
  }, [sorted, currentPage, pageSize]);

  function changePageSize(next: number) {
    setPageSize(next);
    setPage(0);
    localStorage.setItem(storageKey, String(next));
  }

  return (
    <section className="flex min-h-0 flex-col overflow-hidden rounded-lg bg-white shadow-md">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-6 py-4">
        <h2 className="text-base font-bold text-ods-text">{heading}</h2>

        <label className="flex items-center gap-2 text-sm text-ods-text-recessive">
          Rows per page

          <select
            value={pageSize}
            onChange={(e) => changePageSize(parseInt(e.target.value, 10))}
            className="rounded-ods-sm border border-ods-border bg-ods-background px-2 py-1 text-sm text-ods-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-accent"
          >
            {pageSizeOptions.map(size => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
        </label>
      </header>

      {sorted.length === 0 ? (
        <p className="px-5 pb-5 text-sm text-ods-text-recessive">{emptyText}</p>
      ) : (
        <ODSTable
          wrapperProps={{
            role: "region",
            "aria-label": `${heading} table`,
            tabIndex: 0,
            className: "overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-accent",
          }}
          pagination={sorted.length > pageSizeOptions[0]}
          paginationTableProps={{
            page: currentPage,
            pageSize,
            pageTotal: sorted.length,
            pageSizeOptions,
            onChange: (options) => {
              const sizeChanged = options.pageSize !== pageSize;

              if (sizeChanged) {
                changePageSize(options.pageSize);
                return;
              }

              const nextLastPage = Math.max(0, Math.ceil(sorted.length / options.pageSize) - 1);
              setPage(Math.min(options.page, nextLastPage));
            },
          }}
        >
          <ODSTableHead>
            <ODSTableHeadRow>
              {columns.map(column => {
                const active = sort?.key === column.key;

                return (
                  <ODSTableHeadCell
                    key={column.key}
                    className={column.headClassName}
                    label={column.label}
                    type={active ? sort.direction === "asc" ? "sortedUp" : "sortedDown" : "unsorted"}
                    showSortIndicator={!!column.sortValue}
                    onSort={(direction) => {
                      if (!column.sortValue) return;

                      // No direction means ODS reached its "unsorted" step, so
                      // drop the sort and fall back to the default order.
                      if (!direction && active) {
                        setSort(undefined);
                        setPage(0);
                        return;
                      }

                      setSort({
                        key: column.key,
                        direction: direction ?? (active && sort.direction === "asc" ? "desc" : "asc"),
                      });
                      setPage(0);
                    }}
                  />
                );
              })}

              <ODSTableHeadCell label="Detail" alignment="right" />
            </ODSTableHeadRow>
          </ODSTableHead>

          <ODSTableBody>
            {visible.map(event => (
              <ODSTableRow key={event.Id}>
                {columns.map(column => (
                  <ODSTableRowCell
                    key={column.key}
                    className={column.cellClassName}
                    type="slot"
                    contentSlot={column.render(event)}
                  />
                ))}

                <ODSTableRowCell
                  className="whitespace-nowrap"
                  type="slot"
                  alignment="right"
                  contentSlot={
                    <a
                      href={`/Event/${event.Id}`}
                      aria-label={`Open event ${event.Id}`}
                      className="inline-flex h-8 w-11 items-center justify-center rounded-lg border border-black/20 text-ods-text transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-accent"
                    >
                      <ODSArrowRight className="size-4 -rotate-45" aria-hidden />
                    </a>
                  }
                />
              </ODSTableRow>
            ))}
          </ODSTableBody>
        </ODSTable>
      )}
    </section>
  );
}
