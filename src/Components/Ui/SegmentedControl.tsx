import { cn } from "./cn";

export interface SegmentedOption<T extends string | number> {
  value: T;
  label: string;
}

interface ISegmentedControl<T extends string | number> {
  /** Accessible name of the group. */
  label: string;
  value: T;
  options: SegmentedOption<T>[];
  onChange: (value: T) => void;
  className?: string;
}

/**
 * A single-choice control that looks like the ODS tab underline but is
 * announced as a group of toggle buttons. A region pick filters the content
 * below it; it does not open a separate panel, so `role="tablist"` would
 * promise a panel relationship that does not exist.
 *
 * @author Aloento
 * @since 1.8.0
 * @version 1.0.0
 */
export function SegmentedControl<T extends string | number>({ label, value, options, onChange, className }: ISegmentedControl<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("-mx-1 flex max-w-full items-center gap-1 overflow-x-auto px-1", className)}
    >
      {options.map(option => {
        const selected = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative shrink-0 rounded-ods-sm px-3 py-2 text-sm font-medium transition-colors",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-accent",
              "after:absolute after:inset-x-1 after:-bottom-px after:h-[3px] after:rounded-t-full after:bg-ods-accent after:transition-opacity",
              selected
                ? "text-ods-text after:opacity-100"
                : "text-ods-text-recessive after:opacity-0 hover:text-ods-text hover:after:opacity-30"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
