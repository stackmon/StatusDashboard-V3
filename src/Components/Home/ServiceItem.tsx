import dayjs from "dayjs";
import { chain } from "lodash";
import { useEffect, useState } from "react";
import { useAuth } from "react-oidc-context";
import { useStatus } from "~/Services/Status";
import { Models } from "~/Services/Status.Models";
import { DotBadge } from "~/Components/Ui/DotBadge";
import { EventStatus, EventType, IsIncident, IsOpenStatus } from "../Event/Enums";
import { Indicator } from "./Indicator";

import serviceSlugMap from "./serviceSlugMap.json";

interface IServiceItem {
  RegionService: Models.IRegionService;
}

/**
 * @author Aloento
 * @since 1.0.0
 * @version 0.4.0
 */
export function ServiceItem({ RegionService }: IServiceItem) {
  const { DB } = useStatus();
  const auth = useAuth();

  const [type, setType] = useState(EventType.Operational);
  const [future, setFuture] = useState(false);
  const [nonInfoId, setNonInfoId] = useState<number>();
  const [infoId, setInfoId] = useState<number>();

  function getServiceUrl(serviceName: string): string {
    if (serviceName in serviceSlugMap) {
      const value = serviceSlugMap[serviceName as keyof typeof serviceSlugMap];

      if (!value) {
        return "";
      }

      if (value.startsWith('http')) {
        return value;
      }

      return `https://docs.otc.t-systems.com/${value}`;
    }

    const slug = serviceName
      .replace(/\s+/g, '-')
      .replace(/([a-z])([A-Z])/g, '$1-$2')
      .toLowerCase();

    return `https://docs.otc.t-systems.com/${slug}`;
  }

  useEffect(() => {
    const openEvents = chain([...RegionService.Events])
      .filter(x => {
        if (IsIncident(x.Type) && x.End) {
          return false;
        }
        return IsOpenStatus(x.Status);
      })
      .value();

    const nonInfoEvent = chain(openEvents)
      .filter(x => x.Type !== EventType.Information)
      .orderBy(x => x.Type, 'desc')
      .head()
      .value();

    const infoEvent = chain(openEvents)
      .filter(x => x.Type === EventType.Information)
      .filter(x => {
        if (!auth.isAuthenticated) {
          return x.Status === EventStatus.Active;
        }

        return IsOpenStatus(x.Status);
      })
      .orderBy(x => x.Start, 'desc')
      .head()
      .value();

    if (nonInfoEvent) {
      setType(nonInfoEvent.Type);
      setFuture(dayjs(nonInfoEvent.Start).isAfter(dayjs()));
      setNonInfoId(nonInfoEvent.Id);
    } else {
      setType(EventType.Operational);
      setFuture(false);
      setNonInfoId(undefined);
    }

    setInfoId(infoEvent?.Id);
  }, [DB, RegionService, auth.isAuthenticated]);

  return (
    <li className="flex items-center py-2.5">
      {future ? (
        <a className="flex h-6 items-center" href={`/Event/${nonInfoId}`}>
          <span className="relative inline-flex">
            <Indicator Type={EventType.Operational} />

            <DotBadge className="absolute -right-1.5 -top-1.5" />
          </span>
        </a>
      ) :
        nonInfoId ? (
          <a className="flex items-center" href={`/Event/${nonInfoId}`}>
            <Indicator Type={type} />
          </a>
        ) : (
          <Indicator Type={type} />
        )}

      <div className="ml-3 flex w-full items-center justify-between gap-3 text-lg font-medium text-ods-text">
        <a
          href={getServiceUrl(RegionService.Service.Name)}
          target="_blank"
          rel="noreferrer"
          className="rounded-ods-sm underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-accent"
        >
          {RegionService.Service.Name}
        </a>

        {infoId && (
          <a href={`/Event/${infoId}`}>
            <Indicator Type={EventType.Information} />
          </a>
        )}
      </div>
    </li>
  );
}
