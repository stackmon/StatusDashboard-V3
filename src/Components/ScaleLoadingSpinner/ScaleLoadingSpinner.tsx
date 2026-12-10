import { cn } from "../ScaleShared/cn";

/**
 * Port of `scale-loading-spinner` (telekom/scale, MPL-2.0).
 *
 * @author Aloento
 * @since 1.9.0
 * @version 1.0.0
 */
export function LoadingSpinner({ text, className }: { text?: string; className?: string }) {
  return (
    <div className={cn("scale-loading-spinner", "spinner", "spinner--size-large", className)} role="status">
      <div className="spinner__container">
        <svg className="spinner__circle" viewBox="0 0 50 50" aria-hidden="true">
          <circle className="path" cx="25" cy="25" r="22.5" fill="none" strokeWidth="4" />
        </svg>
        <svg className="spinner__circle-background" viewBox="0 0 50 50" aria-hidden="true">
          <circle className="path" cx="25" cy="25" r="22.5" fill="none" strokeWidth="4" />
        </svg>
      </div>
      {text ? <span className="spinner__text">{text}</span> : null}
    </div>
  );
}
