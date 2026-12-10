import { ODSDivider } from "@telekom-ods/react-ui-kit";
import { chain } from "lodash";
import { useMemo } from "react";
import { useStatus } from "~/Services/Status";
import { Models } from "~/Services/Status.Models";
import { ServiceItem } from "./ServiceItem";

interface IStatusCard {
  Category: Models.ICategory;
  Region: Models.IRegion;
}

/**
 * @author Aloento
 * @since 1.0.0
 * @version 0.2.0
 */
export function StatusCard({ Category, Region }: IStatusCard) {
  const { DB } = useStatus();

  const services = useMemo(() =>
    chain(DB.RegionService)
      .filter(x => x.Region.Id === Region.Id)
      .filter(x => x.Service.Category.Id === Category.Id)
      .orderBy(x => x.Service.Name)
      .value()
    , [DB, Region, Category]);

  if (services.length === 0) {
    return null;
  }

  return (
    <section className="flex h-fit flex-col rounded-md bg-white px-3.5 py-5 shadow-md">
      <h3 className="px-3.5 text-2xl font-medium leading-tight text-slate-800">{Category.Name}</h3>

      <ODSDivider spacing />

      <ul className="flex flex-col">
        {services.map((item, i) => (
          <ServiceItem key={i} RegionService={item} />
        ))}
      </ul>
    </section>
  );
}
