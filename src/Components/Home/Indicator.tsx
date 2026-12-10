import {
  ODSCalendar,
  ODSCheckmark,
  ODSCircleClose,
  ODSCircleMinus,
  ODSInformation,
  ODSWarning,
} from "@telekom-ods/react-icons";
import { cn } from "~/Components/Ui/cn";
import { EventType } from "../Event/Enums";

interface IIndicator {
  Type: EventType;
  Size?: number;
  Class?: string;
  /** Set when the icon only repeats a label that is already on screen. */
  decorative?: boolean;
}

/**
 * The coloured state icon used by the service list, the event card and the
 * legend. It used to render a Scale web-component icon whose fill came from
 * `--telekom-color-*` variables; both are gone with Scale, so the same signal is
 * drawn with ODS icons and ODS functional colours.
 */
const Styles: Record<string, { icon: typeof ODSCheckmark; fill: string }> = {
  [EventType.Maintenance]: { icon: ODSCalendar, fill: "var(--colours-functional-informational-standard)" },
  [EventType.Minor]: { icon: ODSCircleMinus, fill: "var(--colours-functional-warning-standard)" },
  [EventType.Major]: { icon: ODSWarning, fill: "var(--colours-functional-notification-notification)" },
  [EventType.Outage]: { icon: ODSCircleClose, fill: "var(--colours-functional-destructive-standard)" },
  [EventType.Information]: { icon: ODSInformation, fill: "var(--colours-basic-text-recessive)" },
  [EventType.Operational]: { icon: ODSCheckmark, fill: "var(--colours-functional-success-standard)" },
};

/**
 * @author Aloento
 * @since 1.0.0
 * @version 0.3.0
 */
export function Indicator({ Type, Size = 20, Class, decorative }: IIndicator) {
  const style = Styles[Type] ?? Styles[EventType.Operational];
  const Icon = style.icon;

  return (
    <Icon
      className={cn("shrink-0", Class)}
      size={Size}
      fill={style.fill}
      decorative={decorative ?? false}
      title={decorative ? undefined : Type}
    />
  );
}
