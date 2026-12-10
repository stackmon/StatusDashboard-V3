import { ODSTableRow, ODSTableRowCell } from "@telekom-ods/react-ui-kit";
import { useMemo } from "react";
import { useAvailability } from "~/Services/Availability";
import { Models } from "~/Services/Status.Models";

/**
 * The ODS functional surface for a monthly availability figure. The previous
 * version built `bg-${colour}-100` strings at runtime, which Tailwind's scanner
 * never sees — the cells had no colour at all in a production build.
 */
function tone(value: number): string {
  if (value >= 99.95) return "var(--colours-functional-success-subtle)";
  if (value >= 99) return "var(--colours-functional-warning-subtle)";
  return "var(--colours-functional-destructive-subtle)";
}

function AvailabilityCells({ Percentages }: { Percentages: number[] }) {
  return (
    <>
      {Percentages.map((percentage, i) => (
        <ODSTableRowCell
          key={i}
          type="label"
          label={percentage.toFixed(2)}
          style={{ backgroundColor: tone(percentage), textAlign: "center" }}
        />
      ))}
    </>
  );
}

/**
 * @author Aloento
 * @since 1.0.0
 * @version 0.3.0
 */
export function CategoryGroup({ Category }: { Category: Models.ICategory }) {
  const { Availa, Region } = useAvailability();

  const avas = useMemo(() => Availa
    .filter(x => x.RS.Region.Id === Region.Id)
    .filter(x => x.RS.Service.Category.Id === Category.Id),
    [Availa, Region, Category]);

  if (!avas.length) {
    return null;
  }

  const [first, ...rest] = avas;

  return (
    <>
      <ODSTableRow>
        <ODSTableRowCell
          type="slot"
          rowSpan={avas.length}
          className="align-top"
          contentSlot={<span className="font-medium text-ods-text">{Category.Name}</span>}
        />

        <ODSTableRowCell type="label" label={first.RS.Service.Name} className="whitespace-nowrap" />

        <AvailabilityCells Percentages={first.Percentages} />
      </ODSTableRow>

      {rest.map((ava, i) => (
        <ODSTableRow key={i}>
          <ODSTableRowCell type="label" label={ava.RS.Service.Name} className="whitespace-nowrap" />

          <AvailabilityCells Percentages={ava.Percentages} />
        </ODSTableRow>
      ))}
    </>
  );
}
