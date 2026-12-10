import { EventType } from "~/Components/Event/Enums";
import { cn } from "./cn";

interface ITone {
  surface: string;
  ink: string;
}

/*
 * The ink is the ODS body text colour rather than the strong functional tone:
 * measured against the tinted surfaces, the strong tones land around 4:1 and
 * axe flags them, while black clears every one of them several times over.
 */
const Ink = "var(--colours-basic-text)";

const Neutral: ITone = {
  surface: "var(--colours-shades-neutral-shades-200)",
  ink: "var(--colours-basic-text)",
};

/**
 * ODS tags only carry a semantic mode, but the dashboard separates minor,
 * major, outage, maintenance and information by colour. Each one is mapped onto
 * an ODS functional pair — the light `subtle` surface with the matching strong
 * ink — so the hue survives without a second palette, and every label keeps
 * readable contrast on the card surface.
 */
const Tones: Record<string, ITone> = {
  [EventType.Minor]: {
    surface: "var(--colours-functional-warning-subtle)",
    ink: Ink,
  },
  [EventType.Major]: {
    surface: "color-mix(in srgb, var(--colours-functional-notification-notification) 14%, var(--colours-basic-background))",
    ink: Ink,
  },
  [EventType.Outage]: {
    surface: "color-mix(in srgb, var(--colours-functional-destructive-standard) 14%, var(--colours-basic-background))",
    ink: Ink,
  },
  [EventType.Maintenance]: {
    surface: "var(--colours-functional-informational-subtle)",
    ink: Ink,
  },
  [EventType.Information]: Neutral,
};

interface IEventTag {
  Type: EventType;
  className?: string;
}

/**
 * @author Aloento
 * @since 1.8.0
 * @version 1.1.0
 */
export function EventTag({ Type, className }: IEventTag) {
  const tone = Tones[Type] ?? Neutral;

  return (
    <span
      className={cn(
        "inline-flex w-fit items-center whitespace-nowrap rounded-ods-sm px-2 py-0.5 text-xs font-medium",
        className
      )}
      style={{ background: tone.surface, color: tone.ink }}
    >
      {Type}
    </span>
  );
}
