import { useState } from "react";
import { Helmet } from "react-helmet";
import { AvailaMatrix } from "~/Components/Availability/AvailaMatrix";
import { RegionSelector } from "~/Components/Home/RegionSelector";
import { Dic } from "~/Helpers/Entities";
import { AvailaContext } from "~/Services/Availability";
import { useStatus } from "~/Services/Status";

/**
 * @author Aloento
 * @since 1.0.0
 * @version 0.2.0
 */
export function Availability() {
  const { DB } = useStatus();
  const [region, setRegion] = useState(DB.Regions[0]);

  return <>
    <Helmet>
      <title>Availability - {Dic.App} {Dic.Prod}</title>
    </Helmet>

    <h1 className="sr-only">Availability matrix</h1>

    {/*
      The region now lives above both the picker and the data provider. It used
      to travel through a module-level rxjs subject, which meant the picker and
      the matrix could disagree during a refresh.
    */}
    <RegionSelector
      Title="Availability Matrix"
      Regions={DB.Regions}
      Value={region}
      OnChange={setRegion}
    />

    <AvailaContext Region={region}>
      <AvailaMatrix />
    </AvailaContext>
  </>;
}

