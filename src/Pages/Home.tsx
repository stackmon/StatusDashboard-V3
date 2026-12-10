import { chain } from "lodash";
import { useMemo, useState } from "react";
import { Helmet } from "react-helmet";
import { Authorized, CanApprove } from "~/Components/Auth/With";
import { EventStatus, EventType, IsIncident, IsOpenStatus } from "~/Components/Event/Enums";
import { Blink } from "~/Components/Home/Blink";
import { EventGrid } from "~/Components/Home/EventGrid";
import { Indicator } from "~/Components/Home/Indicator";
import { Notification } from "~/Components/Home/Notification";
import { RegionSelector } from "~/Components/Home/RegionSelector";
import { StatusCard } from "~/Components/Home/StatusCard";
import { DotBadge } from "~/Components/Ui/DotBadge";
import { Dic } from "~/Helpers/Entities";
import { useStatus } from "~/Services/Status";

/**
 * @component
 * @author Aloento
 * @since 1.0.0
 * @version 0.5.0
 */
export function Home() {
  const { DB, Connection, SavedAt } = useStatus();
  const [region, setRegion] = useState(DB.Regions[0]);

  const categories = useMemo(() => {
    return chain(DB.RegionService)
      .filter(rs => rs.Region.Id === region.Id)
      .map(rs => rs.Service.Category)
      .uniqBy(category => category.Id)
      .orderBy(category => category.Name)
      .value();
  }, [DB, region]);

  const abnormalCount = useMemo(() => {
    const services = chain(DB.Events)
      .filter(e => !e.End)
      .filter(e => IsIncident(e.Type))
      .filter(e => IsOpenStatus(e.Status))
      .flatMap(e => [...e.RegionServices])
      .map(rs => rs.Service)
      .uniqBy(s => s.Id)
      .value();

    return services.length;
  }, [DB]);

  const heading = abnormalCount > 0
    ? abnormalCount === 1
      ? `${abnormalCount} component has an issue, but don't worry, we are working on it.`
      : `${abnormalCount} components have issues, but don't worry, we are working on it.`
    : "All Systems Operational";

  const pendingCount = useMemo(() => chain(DB.Events)
    .filter(e => e.Status === EventStatus.PendingReview)
    .value().length
    , [DB]);

  return (
    <>
      <Helmet>
        <title>{Dic.App} {Dic.Prod}</title>
      </Helmet>

      <h1 className="sr-only">{Dic.App} status overview</h1>

      <Authorized rules={(roles) => pendingCount > 0 && CanApprove(roles)}>
        <Notification
          heading={`You have ${pendingCount} maintenance events pending for review.`}
          variant="informational"
        />
      </Authorized>

      <Notification
        heading={heading}
        variant={abnormalCount > 0 ? "warning" : "success"}
      />

      <EventGrid />

      <RegionSelector
        Title="Current Status"
        Regions={DB.Regions}
        Value={region}
        OnChange={setRegion}
      />

      <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {categories.map(category => (
          <StatusCard key={category.Id} Category={category} Region={region} />
        ))}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-2">
        <Blink Connection={Connection} SavedAt={SavedAt} />

        <ul className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
          {Object.values(EventType).map((state, i) => (
            <li key={i} className="flex items-center gap-x-2 text-sm text-ods-text-recessive">
              <Indicator Type={state} />
              <span>{state}</span>
            </li>
          ))}

          <li className="flex items-center gap-x-2 text-sm text-ods-text-recessive">
            <span className="relative inline-flex">
              <Indicator Type={EventType.Operational} />
              <DotBadge className="absolute -right-1.5 -top-1.5" />
            </span>
            <span>Planned Maintenance</span>
          </li>
        </ul>
      </section>
    </>
  );
}
