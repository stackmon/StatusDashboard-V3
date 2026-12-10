import dayjs from "dayjs";
import type { ConnectionState } from "~/Helpers/Connection";
import { cn } from "~/Components/Ui/cn";

interface IBlink {
  Connection: ConnectionState;
  SavedAt: Date | null;
}

interface IDescription {
  Title: string;
  Text: string;
}

function describe(connection: ConnectionState, savedAt: Date | null): IDescription {
  const cachedAt = savedAt ? dayjs(savedAt).format("HH:mm") : undefined;

  switch (connection) {
    case "offline":
      return {
        Title: "No network connection",
        Text: cachedAt
          ? `Offline — showing data cached at ${cachedAt}`
          : "Offline — no data cached on this device",
      };

    case "connecting":
      return {
        Title: "Connecting to the status API",
        Text: cachedAt ? `Connecting… last data at ${cachedAt}` : "Connecting…",
      };

    default:
      return {
        Title: "Connected",
        Text: cachedAt ? `Last Auto Update at ${cachedAt}` : "Auto Refresh Enabled",
      };
  }
}

const Tones: Record<ConnectionState, string> = {
  online: "bg-ods-success",
  connecting: "bg-ods-warning",
  offline: "bg-ods-error",
};

/**
 * The connection indicator: a pulsing dot in the ODS functional colour of the
 * current connection state, with the same sentence it always had next to it.
 *
 * @author Aloento
 * @since 1.6.0
 * @version 1.1.0
 */
export function Blink({ Connection, SavedAt }: IBlink) {
  const { Title, Text } = describe(Connection, SavedAt);
  const tone = Tones[Connection];

  return (
    <div role="status" aria-live="polite" className="flex items-center gap-x-2.5">
      <span aria-hidden="true" title={Title} className="relative flex size-2.5">
        {Connection === "online" && (
          <span className={cn("absolute inline-flex size-full animate-ping rounded-full opacity-60", tone)} />
        )}
        <span className={cn("relative inline-flex size-2.5 rounded-full", tone)} />
      </span>

      <span className="text-sm text-ods-text-recessive">{Text}</span>
    </div>
  );
}
