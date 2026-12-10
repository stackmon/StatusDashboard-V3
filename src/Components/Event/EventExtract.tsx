import { ODSExport } from "@telekom-ods/react-icons";
import {
  ODSButton,
  ODSSupportMessage,
  ODSTable,
  ODSTableBody,
  ODSTableHead,
  ODSTableHeadCell,
  ODSTableHeadRow,
  ODSTableRow,
  ODSTableRowCell,
} from "@telekom-ods/react-ui-kit";
import { useBoolean } from "ahooks";
import { chain } from "lodash";
import { Dialog } from "~/Components/Ui/Dialog";
import { Models } from "~/Services/Status.Models";
import { useEventExtract } from "./useEventExtract";

/**
 * Splits an incident into one event per affected service.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 0.3.0
 */
export function EventExtract({ Event }: { Event: Models.IEvent }) {
  const { services, setServices, valServices, OnSubmit, Loading } = useEventExtract(Event);
  const [open, { setTrue, setFalse }] = useBoolean();

  const rows = chain([...Event.RegionServices])
    .orderBy(x => x.Service.Name)
    .value();

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => next ? setTrue() : setFalse()}
      blockClose={Loading}
      title="Extract Event"
      size="small"
      trigger={
        <ODSButton size="small" variant="ghost" label="Extract Services" buttonIcon={<ODSExport />} leftIcon />
      }
      actions={
        <>
          <ODSButton variant="secondary" label="Cancel" onClick={setFalse} />
          <ODSButton variant="primary" label="Submit" type="submit" form="event-extract" disabled={Loading} />
        </>
      }
    >
      <form
        id="event-extract"
        className="flex flex-col gap-5"
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          OnSubmit()
            .then((ok) => ok && setFalse())
            .catch(() => { /* the support message already reports the failure */ });
        }}
      >
        <div className="max-h-96 overflow-auto rounded-ods-sm border border-ods-border">
          <ODSTable>
            <ODSTableHead>
              <ODSTableHeadRow>
                <ODSTableHeadCell label="Select" />
                <ODSTableHeadCell label="Service Name" />
                <ODSTableHeadCell label="Region" />
              </ODSTableHeadRow>
            </ODSTableHead>

            <ODSTableBody>
              {rows.map((regionService, i) => {
                const checked = services.includes(regionService);

                return (
                  <ODSTableRow key={i}>
                    <ODSTableRowCell
                      type="slot"
                      contentSlot={
                        <input
                          type="checkbox"
                          className="size-4 accent-ods-accent"
                          aria-label={`Select ${regionService.Service.Name} in ${regionService.Region.Name}`}
                          checked={checked}
                          onChange={(e) => {
                            const next = e.target.checked;

                            setServices((current) => {
                              if (next) {
                                return [...current, regionService];
                              }

                              return current.filter(s => s !== regionService);
                            });
                          }}
                        />
                      }
                    />

                    <ODSTableRowCell type="label" label={regionService.Service.Name} />
                    <ODSTableRowCell type="label" label={regionService.Region.Name} />
                  </ODSTableRow>
                );
              })}
            </ODSTableBody>
          </ODSTable>
        </div>

        <ODSSupportMessage
          mode={valServices ? "error" : "informative"}
          helperText={valServices || `Selected ${services.length} services`}
        />
      </form>
    </Dialog>
  );
}
