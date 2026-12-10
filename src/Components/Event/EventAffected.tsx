import {
  ODSTable,
  ODSTableBody,
  ODSTableHead,
  ODSTableHeadCell,
  ODSTableHeadRow,
  ODSTableRow,
  ODSTableRowCell,
} from "@telekom-ods/react-ui-kit";
import { useMemo } from "react";
import { Models } from "~/Services/Status.Models";

/**
 * The services and regions an event touches.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 0.2.0
 */
export function EventAffected({ Event }: { Event: Models.IEvent }) {
  const list = useMemo(() => {
    const byService = new Map<string, Set<string>>();

    for (const item of Array.from(Event.RegionServices)) {
      const service = item.Service.Name;
      const region = item.Region.Name;

      const regions = byService.get(service);

      if (regions) {
        regions.add(region);
      } else {
        byService.set(service, new Set([region]));
      }
    }

    return Array.from(byService.entries());
  }, [Event]);

  if (list.length === 0) {
    return null;
  }

  return (
    /*
     * A capped scroll area, so one wide incident cannot push the update log off
     * the page. The region is focusable and named so a keyboard user can scroll
     * it without a pointer.
     */
    <div
      role="region"
      aria-label="Affected services and regions"
      tabIndex={0}
      className="max-h-80 overflow-auto rounded-ods-sm border border-ods-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-accent"
    >
    <ODSTable>
      <ODSTableHead>
        <ODSTableHeadRow>
          <ODSTableHeadCell label="Service Name" />
          <ODSTableHeadCell label="Affected Regions" />
        </ODSTableHeadRow>
      </ODSTableHead>

      <ODSTableBody>
        {list.map(([service, regions]) => (
          <ODSTableRow key={service}>
            <ODSTableRowCell type="label" label={service} />
            <ODSTableRowCell type="label" label={Array.from(regions).join(", ")} />
          </ODSTableRow>
        ))}
      </ODSTableBody>
    </ODSTable>
    </div>
  );
}
