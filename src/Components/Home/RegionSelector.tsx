import { ScaleDivider } from "~/Components/Scale/Divider";
import { ScaleTabNav } from "~/Components/Scale/Tabs";
import { useStatus } from "~/Services/Status";
import "./RegionSelector.css";
import { TabItem } from "./TabItem";

interface IRegionSelector {
  Title: string;
  Topic: string;
}

/**
 * @author Aloento
 * @since 1.0.0
 * @version 0.1.0
 */
export function RegionSelector({ Title, Topic }: IRegionSelector) {
  const { DB: { Regions } } = useStatus();

  return (
    <section className="flex flex-col" id="RegionSelector">
      <div className="flex items-center justify-between">
        <label className="text-3xl font-medium text-slate-800">
          {Title}
        </label>

        <ScaleTabNav>
          {Regions.map((item, i) =>
            <TabItem key={i} Item={item} Topic={Topic} />)}
        </ScaleTabNav>
      </div>

      <ScaleDivider />
    </section>
  );
}
