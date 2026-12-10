import { Models } from "~/Services/Status.Models";
import { SegmentedControl } from "~/Components/Ui/SegmentedControl";

interface IRegionSelector {
  Title: string;
  Regions: Models.IRegion[];
  Value: Models.IRegion;
  OnChange: (region: Models.IRegion) => void;
}

/**
 * The heading and region picker that sit above the service cards.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 0.2.0
 */
export function RegionSelector({ Title, Regions, Value, OnChange }: IRegionSelector) {
  return (
    <section className="flex flex-col">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-black/10 pb-1">
        <h2 className="text-3xl font-medium leading-tight text-slate-800">{Title}</h2>

        <SegmentedControl
          label="Region"
          value={Value.Id}
          options={Regions.map(region => ({ value: region.Id, label: region.Name }))}
          onChange={(id) => {
            const next = Regions.find(region => region.Id === id);
            if (next) OnChange(next);
          }}
        />
      </div>
    </section>
  );
}
