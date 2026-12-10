import { useRequest } from "ahooks";
import { useEffect, useRef, useState } from "react";
import { ApiError, getUserFriendlyMessage } from "~/Helpers/ApiError";
import { fetchPlus } from "~/Helpers/fetchPlus";
import { useAppToast } from "~/Helpers/useAppToast";
import { useStatus } from "~/Services/Status";
import { IStatusContext, Models } from "~/Services/Status.Models";
import { useAccessToken } from "../Auth/useAccessToken";
import { EventStatus, EventType, GetEventImpact, IsIncident } from "../Event/Enums";
import { useRouter } from "../Router";

/**
 * A component that already has an active maintenance is reported per component in
 * `result[].error` by the create endpoint, not in the shared `errMsg` field.
 */
function conflictReasons(err: ApiError): string | undefined {
  if (err.status !== 409 || !err.details) {
    return undefined;
  }

  try {
    const result = JSON.parse(err.details)?.result as { error?: string }[] | undefined;
    const reasons = (result ?? [])
      .map(entry => entry?.error)
      .filter((reason): reason is string => Boolean(reason));

    return reasons.length ? Array.from(new Set(reasons)).join("; ") : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Custom hook to manage the state and validation of a form.
 *
 * This hook provides various state variables and functions to handle
 * form inputs, validation, and submission. It ensures that the form
 * data is properly managed and validated before submission.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 0.3.0
 */
export function useNewForm() {
  const { DB, Update, Refresh } = useStatus();

  const [title, _setTitle] = useState("");
  const [valTitle, setValTitle] = useState<string>();
  function setTitle(value = title) {
    let err: boolean = false;

    if (value.length < 8 || value.length > 100) {
      setValTitle("Title must be between 8 and 100 characters.");
      err = true;
    }

    if (!value) {
      setValTitle("Title is required.");
      err = true;
    }

    _setTitle(value);
    if (!err) {
      setValTitle(undefined);
    }
    return !err;
  }

  const [type, _setType] = useState(EventType.Maintenance);
  const [valType, setValType] = useState<string>();
  function setType(value = type) {
    if (!value) {
      setValType("Type is required.");
      return false;
    }

    if (!Object.values(EventType).includes(value)) {
      setValType("Invalid event type.");
      return false;
    }

    _setType(value);
    setValType(undefined);
    setIsShortConfirmed(false);
    setStartNeedsConfirm(false);

    if (IsIncident(value)) {
      _setEnd(undefined);
    }

    return true;
  }

  const [description, _setDescription] = useState("");
  const [valDescription, setValDescription] = useState<string>();
  function setDescription(value = description) {
    let err: boolean = false;

    if (type === EventType.Maintenance && !value) {
      setValDescription("Description is required for maintenance.");
      err = true;
    }

    if (value && ([...value].length < 10 || [...value].length > 1500)) {
      setValDescription("Description must be between 10 and 1500 characters.");
      err = true;
    }

    _setDescription(value);
    if (!err) {
      setValDescription(undefined);
    }
    return !err;
  }

  const [start, _setStart] = useState(new Date());
  const [valStart, setValStart] = useState<string>();
  const [isShortConfirmed, setIsShortConfirmed] = useState(false);
  const [startNeedsConfirm, setStartNeedsConfirm] = useState(false);
  /** Captured when the 36-hour warning opens, so the dialog and the check agree. */
  const [confirmThreshold, setConfirmThreshold] = useState<Date>();

  function clearEnd() {
    setValEnd("End Date is required.");
    _setEnd(undefined);
    return false;
  }

  function dismissStartConfirm() {
    setStartNeedsConfirm(false);
    setIsShortConfirmed(false);
  }

  function setStart(value = start, options: { resetConfirm?: boolean } = {}) {
    const { resetConfirm = true } = options;
    let err: boolean = false;

    // Guard here as well: a caller passing an emptied input would otherwise
    // store an Invalid Date that every comparison below silently accepts.
    if (!value) {
      setValStart("Start Date is required.");
      return false;
    }

    if (isNaN(value.getTime())) {
      setValStart("Start Date is invalid.");
      return false;
    }

    const now = new Date();
    if (end && value > end) {
      setValStart("Start Date cannot be later than End Date.");
      err = true;
    }
    if (value > now && IsIncident(type)) {
      setValStart("Start Date cannot be in the future.");
      err = true;
    }

    if (!err) {
      setValStart(undefined);
    }
    _setStart(value);

    if (resetConfirm) {
      setIsShortConfirmed(false);
      setStartNeedsConfirm(false);
    }

    return !err;
  }

  function clearStart() {
    setValStart("Start Date is required.");
    setIsShortConfirmed(false);
    setStartNeedsConfirm(false);
    return false;
  }

  const [end, _setEnd] = useState<Date>();
  const [valEnd, setValEnd] = useState<string>();
  function setEnd(value = end) {
    let err: boolean = false;

    if (value && value < start) {
      setValEnd("End Date cannot be before Start Date.");
      err = true;
    }

    if (!err) {
      setValEnd(undefined);
    }
    _setEnd(value);

    return !err;
  }

  useEffect(() => {
    setStart();
    setEnd();
    setContactEmail();
  }, [start, end, type]);

  const [contactEmail, _setContactEmail] = useState("");
  const [valContactEmail, setValContactEmail] = useState<string>();

  function setContactEmail(value = contactEmail) {
    let err: boolean = false;

    if (type === EventType.Maintenance && !value) {
      setValContactEmail("Contact Email is required for maintenance.");
      err = true;
    }

    if (value && !value.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setValContactEmail("Please enter a valid email address.");
      err = true;
    }

    if (value && value.length > 100) {
      setValContactEmail("Email must be less than 100 characters.");
      err = true;
    }

    _setContactEmail(value);
    !err && setValContactEmail(undefined);

    return !err;
  }

  const [services, _setServices] = useState<Models.IRegionService[]>([]);
  const [valServices, setValServices] = useState<string>();
  function setServices(action: (curr: Models.IRegionService[]) => Models.IRegionService[] = (s) => s) {
    const updated = action(services);
    let err: boolean = false;

    if (!updated || !updated.length) {
      setValServices("At least one service is required.");
      err = true;
    }

    _setServices(updated);
    if (!err) {
      setValServices(undefined);
    }
    return !err;
  }

  const { Nav } = useRouter();
  const getToken = useAccessToken();
  const toast = useAppToast();
  const snapshotRef = useRef<IStatusContext | null>(null);

  const { runAsync, loading } = useRequest(async () => {
    if (![setTitle(), setType(), setDescription(), setStart(start, { resetConfirm: false }), setEnd(), setServices(), setContactEmail()].every(Boolean)) {
      return;
    }

    const now = new Date();
    const minMaintenanceStart = new Date(now.getTime() + 36 * 60 * 60 * 1000);
    const isShortMaintenanceStart = type === EventType.Maintenance && start < minMaintenanceStart;

    if (isShortMaintenanceStart && !isShortConfirmed) {
      setConfirmThreshold(minMaintenanceStart);
      setStartNeedsConfirm(true);
      setIsShortConfirmed(true);
      return;
    }

    setIsShortConfirmed(false);
    setStartNeedsConfirm(false);

    const status = IsIncident(type)
      ? EventStatus.Detected : EventStatus.PendingReview

    const event: Models.IEvent = {
      Id: Math.max(...DB.Events.map(event => event.Id), 0) + 1,
      Title: title,
      Type: type,
      Start: start,
      End: end,
      Status: status,
      RegionServices: new Set(services),
      Histories: new Set(),
      Description: description,
      ContactEmail: contactEmail,
      Version: 1
    };

    // Save snapshot for rollback (deep copy to avoid shared array references)
    snapshotRef.current = structuredClone(DB);

    const url = process.env.SD_BACKEND_URL!;

    const body: Record<string, any> = {
      title,
      description,
      type: IsIncident(type) ? "incident" : type === EventType.Maintenance ? "maintenance" : "info",
      impact: GetEventImpact(type),
      components: services.map(s => s.Id),
      start_date: start.toISOString()
    }

    if (type === EventType.Maintenance && contactEmail) {
      body.contact_email = contactEmail;
    }

    if (!IsIncident(type) && end) {
      body.end_date = end
    }

    const res = await fetchPlus.postJson<{ result: { incident_id?: number }[] }>(
      `${url}/v2/events`,
      body,
      { token: await getToken() }
    );

    const id = res.result?.at(0)?.incident_id;

    if (id) {
      event.Id = id;
    }

    DB.Events.push(event);
    Update();

    Refresh()?.catch(() => { /* StatusContext already handles load errors */ });

    Nav(`/Event/${event.Id}`);
  }, {
    manual: true,
    onError: (err) => {
      // Rollback on failure
      if (snapshotRef.current) {
        Update(snapshotRef.current);
      }

      const apiError = err instanceof ApiError ? err : ApiError.fromNetwork(err);
      const body = conflictReasons(apiError) ?? getUserFriendlyMessage(apiError);
      toast.showError("Failed to create event", { body });
    },
  });

  const inFlight = useRef(false);

  const submit = () => {
    // The confirmation dialog closes before the request settles, so a second
    // Enter press would otherwise start a parallel create.
    if (inFlight.current) return Promise.resolve(undefined);

    inFlight.current = true;

    return runAsync()
      .catch(() => { /* already reported through onError */ })
      .finally(() => { inFlight.current = false; });
  };

  return {
    State: {
      title,
      type,
      description,
      start,
      end,
      services,
      contactEmail
    },
    Actions: {
      setTitle,
      setType,
      setDescription,
      setStart,
      setEnd,
      clearStart,
      clearEnd,
      setServices,
      setContactEmail,
      dismissStartConfirm
    },
    Validation: {
      title: valTitle,
      type: valType,
      description: valDescription,
      start: valStart,
      startNeedsConfirm,
      confirmThreshold,
      end: valEnd,
      services: valServices,
      contactEmail: valContactEmail
    },
    OnSubmit: submit,
    Loading: loading
  }
}
