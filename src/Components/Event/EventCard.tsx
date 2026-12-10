import dayjs from "dayjs";
import ReactMarkdown from "react-markdown";
import remarkGfm from 'remark-gfm';
import remarkIns from 'remark-ins';
import { Dic } from "~/Helpers/Entities";
import { Models } from "~/Services/Status.Models";
import { Authorized, CanApprove, Roles, useCurrentUserId } from "../Auth/With";
import { Indicator } from "../Home/Indicator";
import { EventStatus, EventType, IsIncident } from "./Enums";
import { EventAffected } from "./EventAffected";
import { EventApprove } from "./EventApprove";
import { EventEditor } from "./EventEditor";
import { EventExtract } from "./EventExtract";

/**
 * The header card of an event: title, the facts, the description and the
 * services it touches.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 0.4.0
 */
export function EventCard({ Event }: { Event: Models.IEvent }) {
  const currentUserId = useCurrentUserId();

  return (
    <section className="flex flex-col gap-6 rounded-2xl bg-ods-card p-5 shadow-ods-card ring-1 ring-black/5 md:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <Indicator Type={Event.Type} />

          <h1 className="break-words text-2xl font-medium text-ods-text">
            {Event.Title}
          </h1>
        </div>

        <div className="flex flex-wrap gap-x-3 gap-y-2">
          <Authorized rules={(roles) =>
            Event.Status === EventStatus.PendingReview && CanApprove(roles)}>
            <EventApprove Event={Event} />
          </Authorized>

          <Authorized rules={(roles) =>
            IsIncident(Event.Type) &&
            Event.RegionServices.size > 1 &&
            CanApprove(roles)}>
            <EventExtract Event={Event} />
          </Authorized>

          <Authorized rules={(roles) => (
            Event.Status === EventStatus.PendingReview &&
            roles.has(Roles.Creators) &&
            currentUserId === Event.Creator
          ) ||
            CanApprove(roles)}>
            <EventEditor Event={Event} />
          </Authorized>
        </div>
      </div>

      <dl className="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-6 gap-y-3 text-sm md:gap-x-10">
        <dt className="text-ods-text-recessive">
          {Event.Type === EventType.Information ? "Type" : "Impact type"}
        </dt>
        <dd className="font-medium text-ods-text">{Event.Type}</dd>

        <dt className="text-ods-text-recessive">Current status</dt>
        <dd className="font-medium text-ods-text">{Event.Status}</dd>

        <dt className="text-ods-text-recessive">Start at</dt>
        <dd className="font-medium text-ods-text">
          {dayjs(Event.Start).tz(Dic.TZ).format(Dic.TimeTZ)}
        </dd>

        <dt className="whitespace-nowrap text-ods-text-recessive">
          {!IsIncident(Event.Type) && Event.Status !== EventStatus.Completed && "(Plan) "}
          End at
        </dt>
        <dd className="font-medium text-ods-text">
          {Event.End ? dayjs(Event.End).tz(Dic.TZ).format(Dic.TimeTZ) : "Still Ongoing"}
        </dd>

        <Authorized>
          {Event.ContactEmail && <>
            <dt className="text-ods-text-recessive">Contact email</dt>
            <dd className="break-all font-medium">
              <a
                href={`mailto:${Event.ContactEmail}`}
                className="rounded-ods-sm text-ods-link underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-accent"
              >
                {Event.ContactEmail}
              </a>
            </dd>
          </>}
        </Authorized>
      </dl>

      {Event.Description && (
        <div className="prose prose-sm max-w-none text-pretty text-ods-text">
          <ReactMarkdown remarkPlugins={[remarkGfm, remarkIns]}>{Event.Description}</ReactMarkdown>
        </div>
      )}

      <EventAffected Event={Event} />
    </section>
  );
}
