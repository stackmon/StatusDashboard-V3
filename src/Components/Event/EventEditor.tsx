import { ODSEdit } from "@telekom-ods/react-icons";
import {
  ODSButton,
  ODSDropdownSelect,
  ODSSupportMessage,
  ODSTextField,
} from "@telekom-ods/react-ui-kit";
import { useBoolean } from "ahooks";
import dayjs from "dayjs";
import ReactMarkdown from 'react-markdown';
import MdEditor from 'react-markdown-editor-lite';
import remarkGfm from 'remark-gfm';
import remarkIns from 'remark-ins';
import { Dialog } from "~/Components/Ui/Dialog";
import { Dic, MDDecsPlugins, MDUpdatePlugins } from "~/Helpers/Entities";
import { Models } from "~/Services/Status.Models";
import { useRoles } from "../Auth/With";
import { EventStatus, EventType, GetStatusList, IsIncident, IsOpenStatus } from "./Enums";
import { useEditForm } from "./useEditForm";

/**
 * The edit dialog: type, status, the three timestamps, the contact address and
 * the two markdown editors.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 0.5.0
 */
export function EventEditor({ Event }: { Event: Models.IEvent }) {
  const { State, Actions, Validation, OnSubmit, Loading } = useEditForm(Event);
  const [open, { setTrue, setFalse }] = useBoolean();
  const roles = useRoles();

  const types = Object.values(EventType).slice(2, 5);
  const statuses = GetStatusList(State.type, Event.Status, roles);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => next ? setTrue() : setFalse()}
      blockClose={Loading}
      title="Edit Event"
      trigger={
        <ODSButton size="small" variant="ghost" label="Edit" buttonIcon={<ODSEdit />} leftIcon />
      }
      actions={
        <>
          <ODSButton variant="secondary" label="Cancel" onClick={setFalse} />
          <ODSButton variant="primary" label="Submit" type="submit" form="event-editor" disabled={Loading} />
        </>
      }
    >
      <form
        id="event-editor"
        className="grid gap-6 md:grid-cols-2"
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          OnSubmit()
            .then(() => setFalse())
            .catch(() => { /* field errors are already shown in the form */ });
        }}
      >
        <div className="flex flex-col gap-5">
          <ODSDropdownSelect
            label="Type"
            value={State.type}
            disabled={!IsIncident(Event.Type)}
            items={types.map(type => ({ label: type, value: type }))}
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

          <ODSDropdownSelect
            label="Status"
            value={State.status}
            items={statuses.map(status => ({ label: status, value: status }))}
            onValueChange={(item) => Actions.setStatus(String(item.value) as EventStatus)}
          />
          {Validation.status && <ODSSupportMessage mode="error" helperText={Validation.status} />}

          <ODSTextField
            labelText="Start CET"
            disabled={IsIncident(State.type) && IsOpenStatus(Event.Status)}
            value={dayjs(State.start).format(Dic.Picker)}
            inputProps={{
              type: "datetime-local",
              onChange: (e) => {
                // An emptied input fires with "", and new Date("") is Invalid
                // Date, which the controlled value would render verbatim.
                if (e.target.value) Actions.setStart(new Date(e.target.value));
              },
            }}
            supportMessageProps={Validation.start ? { mode: "error", helperText: Validation.start } : undefined}
          />

          <ODSTextField
            labelText="(Plan) End CET"
            disabled={!(!IsIncident(State.type) || (State.status && !IsOpenStatus(State.status)))}
            value={State.end ? dayjs(State.end).format(Dic.Picker) : ""}
            inputProps={{
              type: "datetime-local",
              onChange: (e) => {
                if (e.target.value) Actions.setEnd(new Date(e.target.value));
              },
            }}
            supportMessageProps={Validation.end ? { mode: "error", helperText: Validation.end } : undefined}
          />

          <ODSTextField
            labelText="Updated At"
            value={dayjs(State.updateAt).format(Dic.Picker)}
            inputProps={{
              type: "datetime-local",
              onChange: (e) => {
                if (e.target.value) Actions.setUpdateAt(new Date(e.target.value));
              },
            }}
            supportMessageProps={Validation.updateAt ? { mode: "error", helperText: Validation.updateAt } : undefined}
          />

          {State.type === EventType.Maintenance && (
            <ODSTextField
              labelText="Contact Email"
              placeholderText="e.g. DL-TSI_OTC_Storage_Squad@t-systems.com"
              value={State.contactEmail || ""}
              inputProps={{
                type: "email",
                onChange: (e) => Actions.setContactEmail(e.target.value),
              }}
              supportMessageProps={Validation.contactEmail ? { mode: "error", helperText: Validation.contactEmail } : undefined}
            />
          )}
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex min-h-56 flex-col gap-2">
            <label htmlFor="event-description" className="text-sm font-medium text-ods-text">Description</label>

            <MdEditor
              id="event-description"
              className="min-h-0 flex-1"
              placeholder="Optional description for the event"
              renderHTML={(text) => <ReactMarkdown remarkPlugins={[remarkGfm, remarkIns]}>{text}</ReactMarkdown>}
              value={State.description}
              onChange={({ text }) => Actions.setDescription(text)}
              plugins={MDDecsPlugins}
              style={{ minHeight: 0, flex: 1 }}
              config={{ view: { menu: true, md: true, html: false } }}
            />

            {Validation.description && (
              <ODSSupportMessage mode="error" helperText={Validation.description} />
            )}
          </div>

          <div className="flex min-h-56 flex-col gap-2">
            <label htmlFor="event-update" className="text-sm font-medium text-ods-text">Update Message</label>

            <MdEditor
              id="event-update"
              className="min-h-0 flex-1"
              placeholder="Message detailing the updates"
              renderHTML={(text) => <ReactMarkdown remarkPlugins={[remarkGfm, remarkIns]}>{text}</ReactMarkdown>}
              value={State.update}
              onChange={({ text }) => Actions.setUpdate(text)}
              plugins={MDUpdatePlugins}
              style={{ minHeight: 0, flex: 1 }}
              config={{ view: { menu: true, md: true, html: false } }}
            />

            {Validation.update && (
              <ODSSupportMessage mode="error" helperText={Validation.update} />
            )}
          </div>
        </div>
      </form>
    </Dialog>
  );
}
