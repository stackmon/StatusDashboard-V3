import "./ScaleDivider.css";
import { cn } from "../ScaleShared/cn";

/**
 * Port of `scale-divider` (telekom/scale, MPL-2.0).
 *
 * @author Aloento
 * @since 1.9.0
 * @version 1.0.0
 */
export function Divider({ vertical, className }: { vertical?: boolean; className?: string }) {
  return (
    <div className={cn("scale-divider", "divider", vertical && "divider--vertical", className)} aria-hidden="true">
      {vertical ? <span className="divider__vertical" /> : <hr className="divider__horizontal" />}
    </div>
  );
}
