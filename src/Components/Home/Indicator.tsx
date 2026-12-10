import { useMemo } from "react";
import { ScaleIcon, type ScaleIconName } from "~/Components/Scale";
import { EventType } from "../Event/Enums";

interface IIndicator {
  Type: EventType;
  Size?: number;
  Class?: string;
}

const ICON_BY_TYPE: Record<string, ScaleIconName> = {
  [EventType.Maintenance]: "service-maintanance",
  [EventType.Minor]: "action-minus-circle",
  [EventType.Major]: "alert-warning",
  [EventType.Outage]: "action-circle-close",
  [EventType.Information]: "alert-information",
};

const FILL_BY_TYPE: Record<string, string> = {
  [EventType.Maintenance]: "var(--telekom-color-text-and-icon-functional-informational)",
  [EventType.Minor]: "var(--telekom-color-functional-warning-standard)",
  [EventType.Major]: "var(--telekom-color-text-and-icon-functional-warning)",
  [EventType.Outage]: "var(--telekom-color-text-and-icon-functional-danger)",
  [EventType.Information]: "black",
  [EventType.Operational]: "var(--telekom-color-text-and-icon-functional-success)",
};

/**
 * The event-type glyph used by the home and detail pages.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 0.3.0
 */
export function Indicator({ Type, Size, Class }: IIndicator) {
  const name = useMemo(() => ICON_BY_TYPE[Type] ?? "action-success", [Type]);
  const fill = useMemo(() => FILL_BY_TYPE[Type] ?? FILL_BY_TYPE[EventType.Operational], [Type]);

  return (
    <ScaleIcon
      name={name}
      fill={fill}
      size={Size}
      hostClassName={Class}
      accessibilityTitle={Type}
    />
  );
}
