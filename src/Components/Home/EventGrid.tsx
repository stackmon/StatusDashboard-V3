import { useBoolean } from "ahooks";
import dayjs from "dayjs";
import { chain } from "lodash";
import { useLayoutEffect, useRef } from "react";
import { useAuth } from "react-oidc-context";
import { ScaleDataGrid, type ScaleDataGridHandle } from "~/Components/Scale";
import { Dic } from "~/Helpers/Entities";
import { useStatus } from "~/Services/Status";
import { EventStatus, EventType, IsIncident, IsOpenStatus } from "../Event/Enums";
import { getEventTag } from "../History/EventTag";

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

/**
 * Milliseconds until the maintenance window opens, or 0 when it is running.
 */
function maintenanceDistance(start: Date, now: number) {
  return Math.max(start.getTime() - now, 0);
}

/**
 * @author Aloento
 * @since 1.0.0
 * @version 0.4.1
 */
export function EventGrid() {
  const { DB } = useStatus();
  const auth = useAuth();
  const ref = useRef<ScaleDataGridHandle>(null);
  const [hidden, { set }] = useBoolean();

  useLayoutEffect(() => {
    if (!ref.current) {
      return;
    }

    const grid = ref.current;

    grid.fields = [
      { type: "number", label: "ID", sortable: true },
      { type: "tags", label: "Type", sortable: true },
      { type: "date", label: "Start CET", sortable: true },
      { type: "text", label: "Status / Plan CET", sortable: true },
      { type: "text", label: "Region", sortable: true },
      { type: "text", label: "Service", sortable: true, stretchWeight: 0.7 },
      { type: "actions", label: "Detail" },
    ];

    const now = Date.now();

    const events = chain(DB.Events)
      .map((x) => {
        const rs = Array.from(x.RegionServices);

        const Services = chain(rs)
          .map(s => s.Service.Name)
          .uniq()
          .value();

        const Regions = chain(rs)
          .map(r => r.Region.Name)
          .uniq()
          .value();

        return {
          ...x,
          Services,
          Regions
        }
      })
      .filter(x => {
        if (x.Status === EventStatus.PendingReview || (IsIncident(x.Type) && x.End)) {
          return false;
        }

        if (x.Type === EventType.Information) {
          if (auth.isAuthenticated) {
            return IsOpenStatus(x.Status);
          }

          return x.Status === EventStatus.Active;
        }

        return IsOpenStatus(x.Status);
      })
      .orderBy([
        x => eventRank(x.Type),
        x => x.Type === EventType.Maintenance
          ? maintenanceDistance(x.Start, now)
          : -x.Start.getTime(),
        x => x.Id
      ], ["asc", "asc", "asc"])
      .map(x => {
        const tagArray = getEventTag(x.Type);

        return [
          x.Id,
          tagArray,
          dayjs(x.Start).tz(Dic.TZ).format(Dic.Time),
          x.End
            ? dayjs(x.End).tz(Dic.TZ).format(Dic.Time)
            : x.Status,
          x.Regions.join(", "),
          x.Services.length > 3
            ? `${x.Services.slice(0, 3).join(", ")} +${x.Services.length - 3}`
            : x.Services.join(", "),
          [
            {
              label: "↗",
              variant: "secondary",
              href: `/Event/${x.Id}`
            }
          ]
        ];
      })
      .value();

    set(!events.length);
    grid.rows = events;
  }, [ref.current, DB, auth.isAuthenticated]);

  if (hidden) {
    return null;
  }

  return (
    <ScaleDataGrid
      className="sm:rounded-lg sm:bg-white sm:shadow-md home-event-grid"
      pageSize={8}
      heading="Current Events"
      hideBorder
      ref={ref}
    />
  );
}
