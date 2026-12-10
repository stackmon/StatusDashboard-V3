import dayjs from "dayjs";
import { chain } from "lodash";
import { Helmet } from "react-helmet";
import { EventStatus, EventType } from "~/Components/Event/Enums";
import { EventFilters } from "~/Components/History/EventFilters";
import { EventTable, type IEventColumn } from "~/Components/History/EventTable";
import { useEventFilters } from "~/Components/History/useEventFilters";
import { EventTag } from "~/Components/Ui/EventTag";
import { Dic } from "~/Helpers/Entities";
import { useStatus } from "~/Services/Status";
import { Models } from "~/Services/Status.Models";

function servicesOf(event: Models.IEvent) {
  return chain(Array.from(event.RegionServices))
    .map(rs => rs.Service.Name)
    .uniq()
    .value();
}

function regionsOf(event: Models.IEvent) {
  return chain(Array.from(event.RegionServices))
    .map(rs => rs.Region.Name)
    .uniq()
    .value();
}

const Columns: IEventColumn[] = [
  {
    key: "id",
    label: "ID",
    headClassName: "whitespace-nowrap",
    cellClassName: "whitespace-nowrap",
    render: (event) => event.Id,
    sortValue: (event) => event.Id,
  },
  {
    key: "type",
    label: "Type",
    headClassName: "whitespace-nowrap",
    cellClassName: "whitespace-nowrap",
    render: (event) => <EventTag Type={event.Type} />,
    // Declaration order of the enum is not severity order; sort the way the
    // rest of the UI ranks events.
    sortValue: (event) => {
      switch (event.Type) {
        case EventType.Information: return 0;
        case EventType.Outage: return 1;
        case EventType.Major: return 2;
        case EventType.Minor: return 3;
        case EventType.Maintenance: return 4;
        default: return 5;
      }
    },
  },
  {
    key: "start",
    label: "Start CET",
    headClassName: "whitespace-nowrap",
    cellClassName: "whitespace-nowrap",
    render: (event) => dayjs(event.Start).tz(Dic.TZ).format(Dic.Time),
    sortValue: (event) => event.Start.getTime(),
  },
  {
    key: "end",
    label: "End CET",
    headClassName: "whitespace-nowrap",
    cellClassName: "whitespace-nowrap",
    render: (event) => event.End ? dayjs(event.End).tz(Dic.TZ).format(Dic.Time) : "-",
    sortValue: (event) => event.End?.getTime() ?? 0,
  },
  {
    key: "status",
    label: "Status",
    headClassName: "whitespace-nowrap",
    cellClassName: "whitespace-nowrap",
    render: (event) => event.Status,
    sortValue: (event) => event.Status,
  },
  {
    key: "region",
    label: "Region",
    headClassName: "whitespace-nowrap",
    cellClassName: "whitespace-nowrap",
    render: (event) => regionsOf(event).join(", "),
    sortValue: (event) => regionsOf(event).join(", "),
  },
  {
    key: "service",
    label: "Service",
    cellClassName: "whitespace-nowrap",
    render: (event) => {
      const services = servicesOf(event);

      return services.length > 2
        ? `${services.slice(0, 2).join(", ")} +${services.length - 2}`
        : services.join(", ");
    },
    sortValue: (event) => servicesOf(event).join(", "),
  },
];

/**
 * @author Aloento
 * @since 1.2.0
 * @version 1.4.0
 */
export function History() {
  const { DB } = useStatus();

  const events = DB.Events.filter(
    (x) => x.Status !== EventStatus.PendingReview
  );

  const {
    filters,
    validation,
    filteredEvents,
    setFilters,
    setValidation,
    clearFilters,
  } = useEventFilters(events);

  return (
    <div className="flex flex-col gap-4">
      <Helmet>
        <title>History - {Dic.App} {Dic.Prod}</title>
      </Helmet>

      <h1 className="sr-only">Event history</h1>

      <EventFilters
        filters={filters}
        validation={validation}
        regions={DB.Regions}
        totalEvents={events.length}
        filteredCount={filteredEvents.length}
        onFiltersChange={setFilters}
        onValidationChange={setValidation}
        onClearFilters={clearFilters}
      />

      <EventTable
        heading="Event History"
        events={filteredEvents}
        columns={Columns}
        storageKey="historyPageSize"
        defaultPageSize={20}
      />
    </div>
  );
}
