import {
  ODSButton,
  ODSDropdownSelect,
  ODSSupportMessage,
  ODSTextField,
} from "@telekom-ods/react-ui-kit";
import dayjs from "dayjs";
import { orderBy } from "lodash";
import ReactMarkdown from 'react-markdown';
import MdEditor from 'react-markdown-editor-lite';
import remarkGfm from 'remark-gfm';
import remarkIns from 'remark-ins';
import { Dialog } from "~/Components/Ui/Dialog";
import { Dic, MDDecsPlugins } from "~/Helpers/Entities";
import { useStatus } from "~/Services/Status";
import { CanApprove, useRoles } from "../Auth/With";
import { EventType, IsIncident } from "../Event/Enums";
import { useNewForm } from "./useNewForm";

/**
 * The create-event form: type, title, description, the service/region matrix,
 * the window and the contact address, plus the confirmation that covers a start
 * time inside the 36-hour notice period.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 0.3.0
 */
export function NewForm() {
  const { DB } = useStatus();
  const { State, Actions, Validation, OnSubmit, Loading } = useNewForm();
  const roles = useRoles();
  const isCreatorOnly = !CanApprove(roles);

  const availableTypes = isCreatorOnly
    ? [EventType.Maintenance]
    : Object.values(EventType).slice(1);

  return (
    <>
      <form
        autoComplete="off"
        className="flex flex-col gap-6 rounded-ods-md border border-ods-border bg-ods-surface px-5 py-6 md:px-8 md:py-7"
        onSubmit={(e) => {
          e.preventDefault();
          OnSubmit();
        }}
      >
        <ODSDropdownSelect
          label="Type"
          value={State.type}
          disabled={isCreatorOnly}
          items={availableTypes.map(type => ({ label: type, value: type }))}
          onValueChange={(item) => Actions.setType(String(item.value) as EventType)}
        />
        {Validation.type && <ODSSupportMessage mode="error" helperText={Validation.type} />}

        <ODSTextField
          labelText="Title"
          placeholderText="Please give the title of event"
          showAsterisk
          value={State.title}
          inputProps={{
            required: true,
            onChange: (e) => Actions.setTitle(e.target.value),
          }}
          supportMessageProps={Validation.title ? { mode: "error", helperText: Validation.title } : undefined}
        />

        <div className="flex flex-col gap-2">
          <label htmlFor="new-event-description" className="text-sm font-medium text-ods-text">Description</label>

          <MdEditor
            id="new-event-description"
            className="min-h-48 w-full resize-y overflow-auto"
            placeholder="If there is any known information, please write it down here."
            renderHTML={(text) => <ReactMarkdown remarkPlugins={[remarkGfm, remarkIns]}>{text}</ReactMarkdown>}
            value={State.description}
            onChange={({ text }) => Actions.setDescription(text)}
            plugins={MDDecsPlugins}
            config={{ view: { menu: true, md: true, html: false } }}
          />

          {Validation.description && <ODSSupportMessage mode="error" helperText={Validation.description} />}
        </div>

        <fieldset className="rounded-ods-md border border-ods-border p-4">
          <legend className="px-2 text-sm font-medium text-ods-text">Affected Services</legend>

          <div
            role="region"
            aria-label="Affected services matrix"
            aria-describedby="affected-services-message"
            tabIndex={0}
            className="max-h-72 overflow-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-accent"
          >
            <table className="w-full border-collapse text-sm">
              <caption className="sr-only">
                Select the services and regions that this event affects
              </caption>

              <thead className="sticky top-0 bg-ods-surface">
                <tr>
                  <th scope="col" className="border-b border-ods-border px-3 py-2 text-left font-medium">
                    Service
                  </th>

                  {DB.Regions.map(region => (
                    <th scope="col" key={region.Id} className="border-b border-ods-border px-3 py-2 text-center font-medium">
                      {region.Name}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {orderBy(DB.Services, x => x.Name).map(service => (
                  <tr key={service.Id}>
                    <th scope="row" className="border-b border-ods-stroke-subtle px-3 py-2 text-left font-normal text-ods-text">
                      {service.Name}
                    </th>

                    {DB.Regions.map(region => {
                      const regionService = DB.RegionService.find(
                        rs => rs.Service === service && rs.Region === region
                      );

                      // Compare by id: a failed submit restores a structuredClone
                      // of the DB, so object identity no longer matches.
                      const checked = !!regionService && State.services.some(s => s.Id === regionService.Id);

                      return (
                        <td key={region.Id} className="border-b border-ods-stroke-subtle px-3 py-2 text-center">
                          <input
                            type="checkbox"
                            className="size-4 accent-ods-accent"
                            aria-label={`${service.Name} in ${region.Name}`}
                            disabled={!regionService}
                            checked={checked}
                            onChange={(e) => {
                              const next = e.target.checked;

                              Actions.setServices((current) => {
                                if (next) {
                                  return [...current, regionService!];
                                }

                                return current.filter(s => s.Id !== regionService!.Id);
                              });
                            }}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ODSSupportMessage
            id="affected-services-message"
            className="mt-3"
            mode={Validation.services ? "error" : "informative"}
            helperText={Validation.services || `Selected ${State.services.length} services`}
          />
        </fieldset>

        <ODSTextField
          labelText="Start CET"
          showAsterisk
          value={dayjs(State.start).format(Dic.Picker)}
          inputProps={{
            type: "datetime-local",
            onChange: (e) => {
              // An emptied input is a real user action: hand the undefined to the
              // hook, which reports it through the support message. Swallowing it
              // here would leave the field showing an error-free stale value.
              if (e.target.value) {
                Actions.setStart(new Date(e.target.value));
              } else {
                Actions.clearStart();
              }
            },
          }}
          supportMessageProps={Validation.start ? { mode: "error", helperText: Validation.start } : undefined}
        />

        {!IsIncident(State.type) && (
          <ODSTextField
            labelText="(Plan) End CET"
            showAsterisk={State.type === EventType.Maintenance}
            value={State.end ? dayjs(State.end).format(Dic.Picker) : ""}
            inputProps={{
              type: "datetime-local",
              onChange: (e) => {
                if (e.target.value) {
                  Actions.setEnd(new Date(e.target.value));
                } else {
                  Actions.clearEnd();
                }
              },
            }}
            supportMessageProps={Validation.end ? { mode: "error", helperText: Validation.end } : undefined}
          />
        )}

        {State.type === EventType.Maintenance && (
          <ODSTextField
            labelText="Contact Email"
            placeholderText="e.g. DL-TSI_OTC_Storage_Squad@t-systems.com"
            showAsterisk
            value={State.contactEmail || ""}
            inputProps={{
              type: "email",
              required: true,
              onChange: (e) => Actions.setContactEmail(e.target.value),
            }}
            supportMessageProps={Validation.contactEmail ? { mode: "error", helperText: Validation.contactEmail } : undefined}
          />
        )}

        <ODSButton className="self-end" variant="primary" type="submit" label="Submit" disabled={Loading} />
      </form>

      <Dialog
        open={Validation.startNeedsConfirm}
        blockClose={Loading}
        onOpenChange={(next) => {
          if (!next) Actions.dismissStartConfirm();
        }}
        title="Confirm Start Time"
        size="small"
        actions={
          <>
            <ODSButton variant="secondary" label="Cancel" disabled={Loading} onClick={Actions.dismissStartConfirm} />
            <ODSButton variant="primary" label="Submit anyway" disabled={Loading} onClick={OnSubmit} />
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <ODSSupportMessage
            mode="error"
            helperText="The maintenance start time is earlier than the recommended 36-hour notice period, to give customers a chance to plan accordingly."
          />

          <p className="text-sm text-ods-text">
            Selected: {dayjs(State.start).format("YYYY-MM-DD HH:mm")}
          </p>

          <p className="text-sm text-ods-text-recessive">
            Recommended after: {dayjs(Validation.confirmThreshold).format("YYYY-MM-DD HH:mm")}
          </p>
        </div>
      </Dialog>
    </>
  );
}
