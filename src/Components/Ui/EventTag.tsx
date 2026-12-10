import { EventType } from "~/Components/Event/Enums";
import { cn } from "./cn";

/*
 * The reference dashboard marks event types with Scale's solid tag colours.
 * These map onto the Tailwind palette rather than new literals: black for
 * information, yellow-300 / orange-400 / cyan-400 for minor, major and
 * maintenance, and red-700 for an outage so white type clears AA on it.
 */
const Tones: Record<string, string> = {
  [EventType.Information]: "bg-black text-white",
  [EventType.Minor]: "bg-yellow-300 text-black",
  [EventType.Major]: "bg-orange-400 text-black",
  [EventType.Outage]: "bg-red-700 text-white",
  [EventType.Maintenance]: "bg-cyan-400 text-black",
};

interface IEventTag {
  Type: EventType;
  className?: string;
}

/**
 * @author Aloento
 * @since 1.8.0
 * @version 2.1.0
 */
export function EventTag({ Type, className }: IEventTag) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center whitespace-nowrap rounded px-2 py-0.5 text-xs font-bold",
        Tones[Type] ?? Tones[EventType.Information],
        className
      )}
    >
      {Type}
    </span>
  );
}
