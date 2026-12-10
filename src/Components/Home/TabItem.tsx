import { useCreation } from "ahooks";
import { ScaleTabHeader, ScaleTabPanel } from "~/Components/Scale/Tabs";
import { Station } from "~/Helpers/Entities";
import { Models } from "~/Services/Status.Models";

interface INavWorkaround {
  Item: Models.IRegion;
  Topic: string;
}

/**
 * @author Aloento
 * @since 1.0.0
 * @version 0.1.0
 */
export function TabItem({ Item, Topic }: INavWorkaround) {
  const regionSub = useCreation(
    () => Station.get<Models.IRegion>(Topic), []);

  return <>
    <ScaleTabHeader
      slot="tab"
      onScaleSelect={() => regionSub.next(Item)}
    >
      {Item.Name}
    </ScaleTabHeader>
    <ScaleTabPanel className="hidden" slot="panel" />
  </>;
}
