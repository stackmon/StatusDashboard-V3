import { EventType } from "~/Components/Event/Enums";
import { ScaleTag, type TagColor } from "../ScaleTag/ScaleTag";

/*
 * The reference dashboard marks event types with Scale's coloured tags; the
 * mapping is the one the original code passed to <scale-tag color="…">.
 */
const Colors: Record<string, TagColor> = {
  [EventType.Information]: "standard",
  [EventType.Minor]: "yellow",
  [EventType.Major]: "orange",
  [EventType.Outage]: "red",
  [EventType.Maintenance]: "cyan",
};

interface IEventTag {
  Type: EventType;
  className?: string;
}

/**
 * @author Aloento
 * @since 1.8.0
 * @version 3.0.0
 */
export function EventTag({ Type, className }: IEventTag) {
  return (
    <ScaleTag color={Colors[Type] ?? "standard"} strong className={className}>
      {Type}
    </ScaleTag>
  );
}
