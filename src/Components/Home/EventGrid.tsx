import { ODSArrowRight } from "@telekom-ods/react-icons";
import {
  ScaleDataGrid,
  ScaleDataGridBody,
  ScaleDataGridCell,
  ScaleDataGridHead,
  ScaleDataGridHeadCell,
  ScaleDataGridRow,
  ScaleDataGridScroll,
  ScaleDataGridTable,
} from "~/Components/ScaleDataGrid/ScaleDataGrid";
import dayjs from "dayjs";
import { chain } from "lodash";
import { useMemo, useState } from "react";
import { useAuth } from "react-oidc-context";
import { EventTag } from "~/Components/Ui/EventTag";
import { Dic } from "~/Helpers/Entities";
import { useStatus } from "~/Services/Status";
import { EventStatus, EventType, IsIncident, IsOpenStatus } from "../Event/Enums";

function eventRank(type: EventType) {
  switch (type) {
    case EventType.Information: return 0;
    case EventType.Outage: return 1;
    case EventType.Major: return 2;
    case EventType.Minor: return 3;
    case EventType.Maintenance: return 4;
    default: return 5;
  }
}

/** Milliseconds until the maintenance window opens, or 0 when it is running. */
function maintenanceDistance(start: Date, now: number) {
  return Math.max(start.getTime() - now, 0);
}

interface IRow {
  Id: number;
  Type: EventType;
  Rank: number;
  Start: Date;
  End?: Date;
  Status: EventStatus;
  Regions: string;
  Services: string;
  AllServices: string;
}

type SortKey = "Id" | "Type" | "Start" | "Status" | "Region" | "Service";

interface ISort {
  key: SortKey;
  direction: "asc" | "desc";
}

const PAGE_SIZES = [8, 25, 50];

function compare(left: IRow, right: IRow, key: SortKey): number {
  switch (key) {
    case "Id": return left.Id - right.Id;
    case "Type": return left.Rank - right.Rank;
    case "Start": return left.Start.getTime() - right.Start.getTime();
    case "Status": {
      // The cell shows the planned end when there is one, so the sort has to
      // follow that value rather than the status string.
      const leftEnd = left.End?.getTime();
      const rightEnd = right.End?.getTime();

      if (leftEnd !== undefined && rightEnd !== undefined) return leftEnd - rightEnd;
      if (leftEnd !== undefined) return -1;
      if (rightEnd !== undefined) return 1;

      return String(left.Status).localeCompare(String(right.Status));
    }
    case "Region": return left.Regions.localeCompare(right.Regions);
    case "Service": return left.AllServices.localeCompare(right.AllServices);
  }
}

/**
 * The active events table.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 0.5.0
 */
export function EventGrid() {
  const { DB } = useStatus();
  const auth = useAuth();

  const [sort, setSort] = useState<ISort>();
  const [page, setPage] = useState(0);
  const [pageSize] = useState(PAGE_SIZES[0]);

  const rows = useMemo(() => {
    const now = Date.now();

    return chain(DB.Events)
      .map((event) => {
        const regionServices = Array.from(event.RegionServices);

        const services = chain(regionServices)
          .map(rs => rs.Service.Name)
          .uniq()
          .value();

        const regions = chain(regionServices)
          .map(rs => rs.Region.Name)
          .uniq()
          .value();

        const row: IRow = {
          Id: event.Id,
          Type: event.Type,
          Rank: eventRank(event.Type),
          Start: event.Start,
          End: event.End,
          Status: event.Status,
          Regions: regions.join(", "),
          Services: services.length > 3
            ? `${services.slice(0, 3).join(", ")} +${services.length - 3}`
            : services.join(", "),
          AllServices: services.join(", "),
        };

        return row;
      })
      .filter(row => {
        if (row.Status === EventStatus.PendingReview || (IsIncident(row.Type) && row.End)) {
          return false;
        }

        if (row.Type === EventType.Information) {
          if (auth.isAuthenticated) {
            return IsOpenStatus(row.Status);
          }

          return row.Status === EventStatus.Active;
        }

        return IsOpenStatus(row.Status);
      })
      // Rank groups the list by type. Inside the maintenance bucket the window
      // nearest to now wins, so maintenance planned far ahead cannot push the
      // running one or the next upcoming one down; the other buckets keep the
      // newest-start-first order, and the id breaks ties deterministically.
      .orderBy([
        row => row.Rank,
        row => row.Type === EventType.Maintenance
          ? maintenanceDistance(row.Start, now)
          : -row.Start.getTime(),
        row => row.Id,
      ], ["asc", "asc", "asc"])
      .value();
  }, [DB, auth.isAuthenticated]);

  const sorted = useMemo(() => {
    if (!sort) return rows;

    const ordered = [...rows].sort((left, right) => compare(left, right, sort.key));
    return sort.direction === "asc" ? ordered : ordered.reverse();
  }, [rows, sort]);

  // An auto-refresh can shrink the list under the current page; clamp at render
  // so the body can never end up empty with no pager to escape it.
  const lastPage = Math.max(0, Math.ceil(sorted.length / pageSize) - 1);
  const currentPage = Math.min(page, lastPage);

  const visible = useMemo(() => {
    const start = currentPage * pageSize;
    return sorted.slice(start, start + pageSize);
  }, [sorted, currentPage, pageSize]);

  function sortProps(key: SortKey) {
    const next: "asc" | "desc" | undefined =
      sort?.key === key ? (sort.direction === "asc" ? "desc" : undefined) : (key === "Start" ? "desc" : "asc");

    return {
      sorted: sort?.key === key ? sort.direction : undefined,
      onSort: () => {
        setSort(next ? { key, direction: next } : undefined);
        setPage(0);
      },
    };
  }

  return (
    <section className="overflow-hidden rounded-lg bg-white shadow-md">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-6 py-4">
        <h2 className="text-base font-bold text-ods-text">Current Events</h2>
        <p className="text-sm text-ods-text-recessive">
          {rows.length === 0 ? "Nothing active" : `${rows.length} active`}
        </p>
      </header>

      {rows.length === 0 ? (
        <p className="px-5 pb-5 text-sm text-ods-text-recessive">No active events right now.</p>
      ) : (
        <ScaleDataGrid className="overflow-hidden rounded-lg bg-white shadow-md">
          <ScaleDataGridScroll label="Current events table">
            <ScaleDataGridTable className="w-full" style={{ tableLayout: "fixed" }}>
              <ScaleDataGridHead>
                <tr>
                  <ScaleDataGridHeadCell {...sortProps("Id")} style={{ width: 40, justifyContent: "right" }}>ID</ScaleDataGridHeadCell>
                  <ScaleDataGridHeadCell {...sortProps("Type")} style={{ width: 75 }}>Type</ScaleDataGridHeadCell>
                  <ScaleDataGridHeadCell {...sortProps("Start")} style={{ width: 116 }}>Start CET</ScaleDataGridHeadCell>
                  <ScaleDataGridHeadCell {...sortProps("Status")} style={{ width: 124 }}>Status / Plan CET</ScaleDataGridHeadCell>
                  <ScaleDataGridHeadCell {...sortProps("Region")} style={{ width: 104 }}>Region</ScaleDataGridHeadCell>
                  <ScaleDataGridHeadCell {...sortProps("Service")} style={{ width: 505 }}>Service</ScaleDataGridHeadCell>
                  <ScaleDataGridHeadCell style={{ width: 58 }}>Detail</ScaleDataGridHeadCell>
                </tr>
              </ScaleDataGridHead>

              <ScaleDataGridBody>
                {visible.map(row => (
                  <ScaleDataGridRow key={row.Id}>
                    <ScaleDataGridCell style={{ width: 40 }}>{row.Id}</ScaleDataGridCell>

                    <ScaleDataGridCell style={{ width: 75 }}>
                      <EventTag Type={row.Type} />
                    </ScaleDataGridCell>

                    <ScaleDataGridCell style={{ width: 116 }}>{dayjs(row.Start).tz(Dic.TZ).format(Dic.Time)}</ScaleDataGridCell>

                    <ScaleDataGridCell style={{ width: 124 }}>
                      {row.End ? dayjs(row.End).tz(Dic.TZ).format(Dic.Time) : row.Status}
                    </ScaleDataGridCell>

                    <ScaleDataGridCell style={{ width: 104 }}>{row.Regions}</ScaleDataGridCell>
                    <ScaleDataGridCell style={{ width: 505 }}>{row.Services}</ScaleDataGridCell>

                    <ScaleDataGridCell className="text-right" style={{ width: 58 }}>
                      <a
                        href={`/Event/${row.Id}`}
                        aria-label={`Open event ${row.Id}`}
                        className="inline-flex h-6 w-6 items-center justify-center rounded border border-black/20 text-ods-text transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-accent"
                      >
                        <ODSArrowRight className="size-4 -rotate-45" aria-hidden />
                      </a>
                    </ScaleDataGridCell>
                  </ScaleDataGridRow>
                ))}
              </ScaleDataGridBody>
            </ScaleDataGridTable>
          </ScaleDataGridScroll>

          {sorted.length > PAGE_SIZES[0] ? (
            <div className="flex items-center justify-center gap-2 py-2 text-sm">
              <button type="button" className="px-2" aria-label="First page" onClick={() => setPage(0)}>{"«"}</button>
              <button type="button" className="px-2" aria-label="Previous page" onClick={() => setPage(Math.max(currentPage - 1, 0))}>{"‹"}</button>
              <span className="px-2">
                {currentPage + 1} / {lastPage + 1}
              </span>
              <button type="button" className="px-2" aria-label="Next page" onClick={() => setPage(Math.min(currentPage + 1, lastPage))}>{"›"}</button>
              <button type="button" className="px-2" aria-label="Last page" onClick={() => setPage(lastPage)}>{"»"}</button>
            </div>
          ) : null}
        </ScaleDataGrid>
      )}
    </section>
  );
}
