/**
 * @license
 * Scale https://github.com/telekom/scale
 *
 * Copyright (c) 2021 Egor Kirpichev and contributors, Deutsche Telekom AG
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import "./ScaleTable.css";
import {
  Children,
  Fragment,
  forwardRef,
  isValidElement,
  useEffect,
  useRef,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { iconMarkup } from "../icons";

/** Arrow size upstream passed to the two sort icons. */
const SORT_ICON_SIZE = 16;

function sortIcon(kind: "up" | "down"): string {
  const icon =
    iconMarkup[
      kind === "up" ? "content-sort-indicator-up" : "content-sort-indicator-down"
    ];

  // The registry is the single source of icon geometry; the markup mirrors what
  // ScaleIcon renders, because this span is injected into cells React owns and
  // a portal per header cell would be far heavier than the string it needs.
  return (
    `<span class="scale-icon-host scale-sort-indicator-icon ${kind}">` +
    `<svg class="scale-icon" xmlns="http://www.w3.org/2000/svg" width="${SORT_ICON_SIZE}"` +
    ` height="${SORT_ICON_SIZE}" viewBox="${icon.viewBox}" role="img" aria-hidden="true">` +
    `<g fill="currentColor">${icon.default}</g>` +
    `</svg></span>`
  );
}

const SORT_INDICATOR =
  `<span class="scale-sort-indicator" aria-hidden="true">` +
  sortIcon("up") +
  sortIcon("down") +
  `</span>`;

/**
 * True when the subtree already renders its own `<table>`, which is how every
 * ported dashboard page uses the element.
 */
function containsTable(node: ReactNode, depth = 0): boolean {
  if (depth > 6) return false;

  let found = false;
  Children.forEach(node, (child) => {
    if (found || !isValidElement(child)) return;
    if (child.type === "table") {
      found = true;
      return;
    }
    if (typeof child.type !== "string" && child.type !== Fragment) return;
    found = containsTable(
      (child.props as { children?: ReactNode }).children,
      depth + 1
    );
  });

  return found;
}

export interface ScaleTableProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "className"> {
  className?: string;
  /** Alias for `className`: the ported pages keep writing `class` on the element. */
  class?: string;
  /** Render the sort arrows on every header cell. */
  showSort?: boolean;
  /** Zebra-stripe the rows. */
  striped?: boolean;
  /**
   * @deprecated upstream prop. beta.162 never emitted the class its rule
   * reaches for (getCssClassMap only knew sortable and striped), so the
   * 16px/8px variant was unreachable there; the port applies it when the prop
   * is passed, and leaves the faithful 8px inset otherwise.
   */
  size?: "default";
  /** Raw CSS injected next to the wrapper, as upstream allowed. */
  styles?: string;
  /**
   * Force the content mode. By default it is inferred: children that already
   * contain a `<table>` are rendered as-is, everything else is wrapped in one.
   */
  wrapTable?: boolean;
  children?: ReactNode;
}

/**
 * Port of scale-table (telekom/scale, MPL-2.0).
 *
 * Upstream was a shadow-less custom element: the host itself was the scroll
 * container (`.table`) and the consumer slotted a real `<table>` into it. The
 * port keeps that shape - a `.scale-table` wrapper around caller-owned markup -
 * and the stylesheet is scoped to it so the BEM names cannot leak.
 */
export const ScaleTable = forwardRef<HTMLDivElement, ScaleTableProps>(
  function ScaleTable(
    {
      className,
      class: classProp,
      showSort = false,
      striped = false,
      size,
      styles,
      wrapTable,
      children,
      ...rest
    },
    ref
  ) {
    const rootRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
      if (!showSort) return;

      const root = rootRef.current;
      if (!root) return;

      const inject = () => {
        root.querySelectorAll("th").forEach((th) => {
          if (th.querySelector(".scale-sort-indicator")) return;
          th.insertAdjacentHTML("afterbegin", SORT_INDICATOR);
        });
      };

      inject();

      // React owns the cells, so a re-render can drop the injected span. The
      // same MutationObserver upstream used keeps it in place.
      const observer = new MutationObserver(inject);
      observer.observe(root, { childList: true, subtree: true });

      return () => observer.disconnect();
    }, [showSort, children]);

    const classes = [
      "scale-port",
      "scale-table",
      "table",
      showSort ? "table--sortable" : "",
      striped ? "table--striped" : "",
      size ? `table--size-${size}` : "",
      className,
      classProp,
    ]
      .filter(Boolean)
      .join(" ");

    const setRoot = (node: HTMLDivElement | null) => {
      rootRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    };

    return (
      <div {...rest} ref={setRoot} className={classes}>
        {styles ? <style>{styles}</style> : null}
        {wrapTable ?? !containsTable(children) ? (
          <table>{children}</table>
        ) : (
          children
        )}
      </div>
    );
  }
);

ScaleTable.displayName = "ScaleTable";
