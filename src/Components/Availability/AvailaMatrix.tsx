import {
  ODSTable,
  ODSTableBody,
  ODSTableHead,
  ODSTableHeadCell,
  ODSTableHeadRow,
} from "@telekom-ods/react-ui-kit";
import dayjs from "dayjs";
import { chain } from "lodash";
import { useAvailability } from "~/Services/Availability";
import { CategoryGroup } from "./CategoryGroup";

/**
 * The six-month availability matrix for the selected region.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 0.2.0
 */
export function AvailaMatrix() {
  const { Region } = useAvailability();

  const months = Array.from({ length: 6 }).map((_, i) => {
    const date = dayjs().subtract(5 - i, "month");

    return `${date.year()} ${date.format("MMMM")}`;
  });

  const categories = chain(Array.from(Region.Services))
    .map(x => x.Category)
    .uniqBy(x => x.Id)
    .orderBy(x => x.Name)
    .value();

  return (
    <section className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-ods-md border border-ods-border bg-ods-surface">
        <div
          role="region"
          aria-label="Availability by service and month"
          tabIndex={0}
          className="max-h-[70dvh] overflow-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-accent"
        >
          <ODSTable>
            <ODSTableHead>
              <ODSTableHeadRow>
                <ODSTableHeadCell label="Category" rowSpan={2} />
                <ODSTableHeadCell label="Service" rowSpan={2} />
                <ODSTableHeadCell label="Availability, %" colSpan={6} alignment="right" />
              </ODSTableHeadRow>

              <ODSTableHeadRow>
                {months.map(month => (
                  <ODSTableHeadCell key={month} label={month} alignment="right" className="whitespace-nowrap" />
                ))}
              </ODSTableHeadRow>
            </ODSTableHead>

            <ODSTableBody>
              {categories.map(category => (
                <CategoryGroup key={category.Id} Category={category} />
              ))}
            </ODSTableBody>
          </ODSTable>
        </div>
      </div>

      <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ods-text-recessive">
        <li className="flex items-center gap-2">
          <span aria-hidden className="size-3 rounded-sm" style={{ background: "var(--colours-functional-success-subtle)" }} />
          at least 99.95%
        </li>

        <li className="flex items-center gap-2">
          <span aria-hidden className="size-3 rounded-sm" style={{ background: "var(--colours-functional-warning-subtle)" }} />
          at least 99%
        </li>

        <li className="flex items-center gap-2">
          <span aria-hidden className="size-3 rounded-sm" style={{ background: "var(--colours-functional-destructive-subtle)" }} />
          below 99%
        </li>
      </ul>
    </section>
  );
}
