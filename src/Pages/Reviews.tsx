import dayjs from "dayjs";
import { chain } from "lodash";
import { Helmet } from "react-helmet";
import { Authorized, CanApprove, CanCreate, useCurrentUserId, useRoles } from "~/Components/Auth/With";
import { EventStatus } from "~/Components/Event/Enums";
import { EventTable, type IEventColumn } from "~/Components/History/EventTable";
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
    key: "start",
    label: "Plan Start CET",
    headClassName: "whitespace-nowrap",
    cellClassName: "whitespace-nowrap",
    render: (event) => dayjs(event.Start).tz(Dic.TZ).format(Dic.Time),
    sortValue: (event) => event.Start.getTime(),
  },
  {
    key: "end",
    label: "Plan End CET",
    headClassName: "whitespace-nowrap",
    cellClassName: "whitespace-nowrap",
    render: (event) => event.End ? dayjs(event.End).tz(Dic.TZ).format(Dic.Time) : "-",
    sortValue: (event) => event.End?.getTime() ?? 0,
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
 * @since 1.3.0
 * @version 0.4.0
 */
export function Reviews() {
  const { DB } = useStatus();
  const roles = useRoles();
  const currentUserId = useCurrentUserId();
  const canApprove = CanApprove(roles);

  const pendingEvents = DB.Events.filter((x) =>
    x.Status === EventStatus.PendingReview &&
    (canApprove || x.Creator === currentUserId)
  );

  return (
    <Authorized rules={CanCreate}>
      <Helmet>
        <title>Reviews - {Dic.App} {Dic.Prod}</title>
      </Helmet>

      <h1 className="sr-only">Pending reviews</h1>

      <EventTable
        heading="Pending Review Maintenances"
        events={pendingEvents}
        columns={Columns}
        storageKey="reviewsPageSize"
        defaultPageSize={10}
        emptyText="Nothing is waiting for your review."
      />
    </Authorized>
  );
}
