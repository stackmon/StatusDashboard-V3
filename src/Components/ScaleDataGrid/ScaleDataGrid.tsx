import "./ScaleDataGrid.css";
import type { ReactNode, TableHTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { cn } from "../ScaleShared/cn";

/**
 * Port of the table half of `scale-data-grid` (telekom/scale, MPL-2.0).
 *
 * The grid is not a normal table: `tbody`, `tr` and `td` are re-displayed as
 * block / inline-block, which is what produces the 54px rows and the measured
 * cell metrics. The class names below are the ones the original stylesheet
 * targets, so the copied CSS applies unchanged.
 *
 * @author Aloento
 * @since 2.0.0
 * @version 1.0.0
 */
export function ScaleDataGrid({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("scale-data-grid", "data-grid", className)}>{children}</div>;
}

export function ScaleDataGridScroll({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="data-grid__scroll-container overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-accent"
    >
      {children}
    </div>
  );
}

export function ScaleDataGridTable({ className, children, ...rest }: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <table className={cn("data-grid__table", className)} {...rest}>
      {children}
    </table>
  );
}

export function ScaleDataGridHead({ children }: { children: ReactNode }) {
  return <thead className="thead">{children}</thead>;
}

interface IHeadCell extends ThHTMLAttributes<HTMLTableCellElement> {
  sorted?: "asc" | "desc";
  onSort?: () => void;
  children: ReactNode;
}

export function ScaleDataGridHeadCell({ sorted, onSort, className, children, ...rest }: IHeadCell) {
  const ariaSort = sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : "none";

  return (
    <th scope="col" aria-sort={ariaSort} className={cn("thead__cell", onSort && "thead-sortable", className)} {...rest}>
      <button type="button" className="thead__text" onClick={onSort}>
        {children}
      </button>
    </th>
  );
}

export function ScaleDataGridBody({ children }: { children: ReactNode }) {
  return <tbody className="tbody">{children}</tbody>;
}

export function ScaleDataGridRow({ className, children }: { className?: string; children: ReactNode }) {
  return <tr className={cn("tbody__row", className)}>{children}</tr>;
}

export function ScaleDataGridCell({ className, children, ...rest }: TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={cn("tbody__cell", className)} {...rest}>
      {children}
    </td>
  );
}
