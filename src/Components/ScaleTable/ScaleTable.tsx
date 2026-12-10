import "./ScaleTable.css";
import type { TableHTMLAttributes } from "react";
import { cn } from "../ScaleShared/cn";

/**
 * Port of `scale-table` (telekom/scale, MPL-2.0): a `.table` wrapper around a
 * real table, with the original element styles applied.
 *
 * @author Aloento
 * @since 1.9.0
 * @version 1.0.0
 */
export function Table({ className, children, ...rest }: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className={cn("scale-table", "table", "table--size-default", className)}>
      <table {...rest}>{children}</table>
    </div>
  );
}
