import {
  ODSTable,
  ODSTableBody,
  ODSTableHead,
  ODSTableHeadCell,
  ODSTableHeadRow,
  ODSTableRow,
  ODSTableRowCell,
} from "@telekom-ods/react-ui-kit";
import dayjs from "dayjs";
import { chain } from "lodash";
import ReactMarkdown from "react-markdown";
import remarkGfm from 'remark-gfm';
import remarkIns from 'remark-ins';
import { Dic } from "~/Helpers/Entities";
import { Models } from "~/Services/Status.Models";

/**
 * The update history of one event.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 0.3.0
 */
export function EventLog({ Event }: { Event: Models.IEvent }) {
  const list = chain(Array.from(Event.Histories))
    .orderBy(x => x.Created, "desc")
    .value();

  return (
    <section className="overflow-hidden rounded-2xl bg-ods-card shadow-ods-card ring-1 ring-black/5">
      <header className="px-6 pb-2 pt-6">
        <h2 className="text-[1.375rem] font-medium leading-tight text-ods-text">Updates</h2>
      </header>

      {list.length === 0 ? (
        <p className="px-5 pb-5 text-sm text-ods-text-recessive">No updates yet.</p>
      ) : (
        <ODSTable>
          <ODSTableHead>
            <ODSTableHeadRow>
              <ODSTableHeadCell className="whitespace-nowrap" label="Status & Time" />
              <ODSTableHeadCell label="Information" />
            </ODSTableHeadRow>
          </ODSTableHead>

          <ODSTableBody>
            {list.map((history, i) => (
              <ODSTableRow key={i}>
                <ODSTableRowCell
                  className="align-top whitespace-nowrap"
                  type="slot"
                  contentSlot={
                    <div className="flex flex-col gap-1">
                      <span className="font-medium text-ods-text">{history.Status}</span>
                      <span className="text-sm text-ods-text-recessive">
                        {dayjs(history.Created).tz(Dic.TZ).format(Dic.TimeTZ)}
                      </span>
                    </div>
                  }
                />

                <ODSTableRowCell
                  type="slot"
                  className="prose prose-sm max-w-none text-ods-text"
                  contentSlot={<ReactMarkdown remarkPlugins={[remarkGfm, remarkIns]}>{history.Message}</ReactMarkdown>}
                />
              </ODSTableRow>
            ))}
          </ODSTableBody>
        </ODSTable>
      )}
    </section>
  );
}
