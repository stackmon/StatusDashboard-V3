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

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ScaleIcon, type ScaleIconName } from "../icons";
import { ScaleTag } from "../Tag";
import { cn } from "../shared/cn";
import { GridButton } from "./GridButton";
import { GridCheckbox } from "./GridCheckbox";
import { GridLink } from "./GridLink";
import { GridProgressBar } from "./GridProgressBar";
import { GridSwitch } from "./GridSwitch";
import type {
  CellDefinition,
  DataGridAction,
  DataGridCellType,
  DataGridTag,
  InternalField,
} from "./types";

/* ------------------------------------------------------------------------- *
 * Shared helpers
 * ------------------------------------------------------------------------- */

/** Cell paragraphs use the upstream typography utilities (see DataGrid.css). */
const BODY_TEXT = "scl-body";

function asString(value: unknown): string {
  return value === null || value === undefined ? "" : String(value);
}

/**
 * Parses a date string with the tokens date-fns would have handled upstream.
 * date-fns is not a dependency of this workspace, so the handful of tokens the
 * grid actually used are expanded by hand; anything else falls back to the
 * native parser and, failing that, to text comparison.
 */
export function parseDateValue(value: unknown, format?: string): number {
  if (value instanceof Date) {
    return value.getTime();
  }
  const raw = asString(value);
  if (!raw) {
    return Number.NaN;
  }
  if (!format) {
    const parsed = Date.parse(raw);
    return Number.isNaN(parsed) ? Number.NaN : parsed;
  }

  const order = [
    "yyyy",
    "yy",
    "MMMM",
    "MMM",
    "MM",
    "M",
    "dd",
    "d",
    "HH",
    "H",
    "mm",
    "m",
    "ss",
    "s",
  ];
  const patterns: Record<string, string> = {
    yyyy: "(\\d{4})",
    yy: "(\\d{2})",
    MMMM: "([A-Za-z]+)",
    MMM: "([A-Za-z]+)",
    MM: "(\\d{1,2})",
    M: "(\\d{1,2})",
    dd: "(\\d{1,2})",
    d: "(\\d{1,2})",
    HH: "(\\d{1,2})",
    H: "(\\d{1,2})",
    mm: "(\\d{1,2})",
    m: "(\\d{1,2})",
    ss: "(\\d{1,2})",
    s: "(\\d{1,2})",
  };

  let pattern = "";
  const keys: string[] = [];
  let index = 0;
  while (index < format.length) {
    const token = order.find((candidate) => format.startsWith(candidate, index));
    if (token) {
      keys.push(token);
      pattern += patterns[token];
      index += token.length;
    } else {
      pattern += format[index].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      index += 1;
    }
  }

  const match = new RegExp("^" + pattern + "$").exec(raw);
  if (!match) {
    const parsed = Date.parse(raw);
    return Number.isNaN(parsed) ? Number.NaN : parsed;
  }

  const values: Record<string, number> = {};
  keys.forEach((key, position) => {
    const text = match[position + 1];
    if (key === "MMMM" || key === "MMM") {
      const months = [
        "jan",
        "feb",
        "mar",
        "apr",
        "may",
        "jun",
        "jul",
        "aug",
        "sep",
        "oct",
        "nov",
        "dec",
      ];
      values.month = months.indexOf(text.slice(0, 3).toLowerCase()) + 1;
    } else if (key === "yyyy") {
      values.year = Number(text);
    } else if (key === "yy") {
      values.year = 2000 + Number(text);
    } else if (key === "M" || key === "MM") {
      values.month = Number(text);
    } else if (key === "d" || key === "dd") {
      values.day = Number(text);
    } else if (key === "H" || key === "HH") {
      values.hours = Number(text);
    } else if (key === "m" || key === "mm") {
      values.minutes = Number(text);
    } else if (key === "s" || key === "ss") {
      values.seconds = Number(text);
    }
  });

  const date = new Date(
    values.year ?? new Date().getFullYear(),
    (values.month ?? 1) - 1,
    values.day ?? 1,
    values.hours ?? 0,
    values.minutes ?? 0,
    values.seconds ?? 0
  );
  const time = date.getTime();
  return Number.isNaN(time) ? Number.NaN : time;
}

/** Appends a DOM node supplied by the consumer (html cell). */
export function DomNode({ node, className }: { node: HTMLElement; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const host = ref.current;
    if (!host) {
      return;
    }
    host.replaceChildren(node);
    return () => {
      if (node.parentNode === host) {
        host.removeChild(node);
      }
    };
  }, [node]);

  return <div ref={ref} className={className} />;
}

type HtmlNode = HTMLElement & { isExpanded?: boolean };

function asHtmlNode(content: unknown): HtmlNode | null {
  return content instanceof HTMLElement ? (content as HtmlNode) : null;
}

/* ------------------------------------------------------------------------- *
 * Cell types
 * ------------------------------------------------------------------------- */

const TextCell: CellDefinition = {
  defaults: { sortBy: "text" },
  render: ({ field, content, rowIndex, columnIndex, isAutoWidthCheck, onEdit }) => {
    const {
      variant = "body",
      editable = false,
      iconPrefix,
      iconSuffix,
      iconPrefixAccessibilityTitle,
      iconSuffixAccessibilityTitle,
      label,
      textFieldProps,
    } = field;

    if (isAutoWidthCheck && editable) {
      return (
        <p className={cn(BODY_TEXT)} style={{ paddingRight: 26 }}>
          {asString(content)}
        </p>
      );
    }

    if (editable) {
      return (
        <input
          type="text"
          {...(textFieldProps as Record<string, unknown>)}
          value={asString(content)}
          aria-label={label}
          className={cn(
            "scale-port scale-text-field box-border h-8 w-full",
            "rounded-[var(--telekom-radius-small)] border border-[var(--telekom-color-ui-border-standard)]",
            "bg-[var(--telekom-color-ui-state-fill-standard)]",
            "px-[var(--telekom-spacing-composition-space-06)] py-[5px]",
            "[font:var(--telekom-text-style-body)]",
            "text-[color:var(--telekom-color-text-and-icon-standard)]",
            "outline-none focus:border-[var(--telekom-color-functional-focus-standard)]"
          )}
          onChange={(event) => onEdit(event.target.value, rowIndex, columnIndex)}
        />
      );
    }

    return (
      <div className="tbody__text-cell flex items-center">
        {iconPrefix ? (
          <span className="tbody__text-cell-prefix mr-[0.5em] inline-flex items-center">
            <ScaleIcon
              name={iconPrefix as ScaleIconName}
              accessibilityTitle={iconPrefixAccessibilityTitle || label}
            />
          </span>
        ) : null}
        <p className={cn("scl-" + variant, "overflow-hidden text-ellipsis")}>
          {isAutoWidthCheck ? asString(content) + "w" : (content as ReactNode)}
        </p>
        {iconSuffix ? (
          <span className="tbody__text-cell-suffix ml-[0.5em] inline-flex items-center">
            <ScaleIcon
              name={iconSuffix as ScaleIconName}
              accessibilityTitle={iconSuffixAccessibilityTitle || label}
            />
          </span>
        ) : null}
      </div>
    );
  },
};

const DateCell: CellDefinition = {
  defaults: { sortBy: "date" },
  render: ({ content, isAutoWidthCheck }) => {
    let value = asString(content);
    if (isAutoWidthCheck) {
      value = value.replace(/[0-9]/g, "8");
    }
    return <p className={cn(BODY_TEXT, "overflow-hidden text-ellipsis")}>{value}</p>;
  },
};

const NumberCell: CellDefinition = {
  defaults: { textAlign: "right", sortBy: "number" },
  render: ({ field, content, isAutoWidthCheck, isMobile }) => {
    const {
      precision = Infinity,
      decimalSymbol = ".",
      groupSymbol = "",
      prefix = "",
      suffix = "",
    } = field;

    let value: string | number = content as string | number;

    if (isAutoWidthCheck) {
      value = Number(asString(value).replace(/[0-9]/g, "8"));
    }

    if ((precision as number) < 100) {
      value = Number(value).toFixed(precision as number);
    } else {
      value = asString(value);
    }

    if (groupSymbol || decimalSymbol !== ".") {
      const parts = String(value).split(".");
      if (groupSymbol) {
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, groupSymbol);
      }
      value = parts.join(decimalSymbol);
    }

    if (prefix || suffix) {
      value = prefix + value + suffix;
    }

    return (
      <p className={cn(BODY_TEXT, "overflow-hidden text-ellipsis text-right", !isMobile && "w-full")}>
        {value}
      </p>
    );
  },
};

const TagsCell: CellDefinition = {
  defaults: { sortBy: "text" },
  render: ({ content }) => {
    let tags: DataGridTag[] = [];
    if (typeof content === "string") {
      // Backwards compatibility: comma delimited strings.
      tags = content.split(",").map((entry) => ({
        content: entry,
        color: "standard",
      }));
    } else if (Array.isArray(content)) {
      tags = content as DataGridTag[];
    }

    return (
      <ul className="tbody__tag-list m-0 list-none p-0 [&>li]:mr-2 [&>li]:inline-block [&>li:last-child]:mr-0">
        {tags.map((tag, index) => (
          <li key={index}>
            <ScaleTag
              size={tag.size || "small"}
              strong={(tag.type ?? "strong") === "strong"}
              color={tag.color || "standard"}
            >
              {tag.content}
            </ScaleTag>
          </li>
        ))}
      </ul>
    );
  },
};

const EmailCell: CellDefinition = {
  defaults: { sortBy: "text" },
  render: ({ content }) => {
    const href = asString(content);
    return <GridLink href={href}>{href.replace(/^mailto:/i, "")}</GridLink>;
  },
};

const TelephoneCell: CellDefinition = {
  defaults: { sortBy: "text" },
  render: ({ content }) => {
    const href = asString(content);
    return <GridLink href={href}>{href.replace(/^tel:/i, "")}</GridLink>;
  },
};

const LinkCell: CellDefinition = {
  defaults: { sortBy: "text" },
  render: ({ content }) => {
    if (typeof content === "string") {
      return (
        <GridLink href={content} target="_blank">
          {content.replace(/^https?:\/\//i, "")}
        </GridLink>
      );
    }

    const { text, ...props } = (content ?? {}) as {
      text?: ReactNode;
      href?: string;
      target?: string;
    };

    return (
      <GridLink href={props.href ?? "#"} target={props.target}>
        {text}
      </GridLink>
    );
  },
};

const CheckboxCell: CellDefinition = {
  defaults: { sortBy: "number" },
  getLongestContent: ({ rows, columnIndex }) => rows[0]?.[columnIndex],
  render: ({ field, content, rowIndex, columnIndex, onEdit }) => {
    const { style = "checkbox", editable = false, label } = field;
    const checked = Boolean(content);

    if (style === "switch") {
      return (
        <GridSwitch
          size="small"
          checked={checked}
          disabled={!editable}
          ariaLabel={label}
          onChange={(value) => onEdit(value, rowIndex, columnIndex)}
        />
      );
    }

    return (
      <GridCheckbox
        checked={checked}
        disabled={!editable}
        ariaLabel={label}
        onCheckedChange={(value) => onEdit(value, rowIndex, columnIndex)}
      />
    );
  },
};

const SelectCell: CellDefinition = {
  defaults: { sortBy: "text" },
  render: ({ field, content, rowIndex, columnIndex, isAutoWidthCheck, onEdit }) => {
    const { options = [], editable = false, label } = field;

    if (isAutoWidthCheck) {
      return (
        <p className={cn(BODY_TEXT)} style={{ paddingRight: 56 }}>
          {asString(content)}
        </p>
      );
    }

    // The DropdownSelect port is not in this workspace yet; a native select
    // keeps the cell readable and editable until it lands.
    return (
      <select
        className={cn(
          "scale-port scale-dropdown-select box-border h-8 w-full",
          "rounded-[var(--telekom-radius-small)] border border-[var(--telekom-color-ui-border-standard)]",
          "bg-[var(--telekom-color-ui-state-fill-standard)] px-2",
          "[font:var(--telekom-text-style-body)]",
          "text-[color:var(--telekom-color-text-and-icon-standard)]",
          "outline-none focus:border-[var(--telekom-color-functional-focus-standard)]"
        )}
        value={asString(content)}
        aria-label={label}
        disabled={!editable}
        onChange={(event) => onEdit(event.target.value, rowIndex, columnIndex)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    );
  },
};

const GraphCell: CellDefinition = {
  defaults: { sortBy: "number" },
  render: ({ field, content }) => {
    const { style = "progress", min = 0, max = 100 } = field;
    const numeric = Number(content);
    const digits = String(content).replace(".", "").length || 1;
    const progress = parseFloat(
      (
        ((numeric - (min as number)) / ((max as number) - (min as number))) *
        100
      ).toPrecision(digits)
    );

    if (style === "bar") {
      return (
        <div className="tbody__bar-cell inline-flex w-full items-center gap-2">
          <GridProgressBar percentage={progress} decorative />
          <p className={cn(BODY_TEXT)}>{asString(content)}</p>
        </div>
      );
    }

    return (
      <div className="w-full">
        <GridProgressBar percentage={progress} showStatus />
      </div>
    );
  },
};

const HTMLCell: CellDefinition = {
  defaults: {},
  getLongestContent: ({ rows, columnIndex, field }) => {
    if (field.display === "inline") {
      let maxLength = -1;
      let longest: unknown;
      rows.forEach((row) => {
        const node = asHtmlNode(row[columnIndex]);
        const length = node?.textContent?.length ?? 0;
        if (node && length > maxLength) {
          longest = node;
          maxLength = length;
        }
      });
      return longest;
    }
    return rows[0]?.[columnIndex];
  },
  render: ({ field, content, isAutoWidthCheck, localization, onInvalidate }) => {
    const node = asHtmlNode(content);
    if (!node) {
      return <p className={cn(BODY_TEXT)}>{asString(content)}</p>;
    }

    if (field.display === "inline") {
      return (
        <div className="tbody__html-cell tbody__html-cell--inline inline-flex max-w-full items-center">
          <DomNode node={node} />
        </div>
      );
    }

    if (isAutoWidthCheck) {
      return <p className={cn(BODY_TEXT)}>{asString(node.textContent)}</p>;
    }

    const label = () => {
      if (localization?.expand && localization?.collapse) {
        return node.isExpanded ? localization.collapse : localization.expand;
      }
      return (
        "Activate to " + (node.isExpanded ? "collapse" : "expand") + " content"
      );
    };

    return (
      <GridButton
        variant="secondary"
        size="small"
        iconOnly
        ariaLabel={label()}
        onClick={() => {
          node.isExpanded = !node.isExpanded;
          onInvalidate();
        }}
      >
        <ScaleIcon
          name={
            node.isExpanded
              ? "navigation-collapse-up"
              : "navigation-collapse-down"
          }
          size={14}
        />
      </GridButton>
    );
  },
};

const ActionsCell: CellDefinition = {
  defaults: {},
  render: ({ content }) => {
    const actions = Array.isArray(content) ? (content as DataGridAction[]) : [];

    return (
      <div className="tbody__actions flex items-center [&>*]:mr-[var(--telekom-spacing-composition-space-04)]">
        {actions.map((action, index) => {
          const htmlLabel =
            typeof action.label === "object" &&
            action.label !== null &&
            "__html" in action.label;
          const icon =
            action.iconName === "edit" ? (
              <ScaleIcon name="action-edit" decorative />
            ) : action.iconName === "delete" ? (
              <ScaleIcon name="action-remove" decorative />
            ) : null;

          return (
            <GridButton
              key={index}
              size={action.size ?? "small"}
              variant={action.variant}
              href={action.href}
              target={action.target}
              rel={action.rel}
              disabled={action.disabled}
              iconOnly={action.iconOnly}
              ariaLabel={action.innerAriaLabel}
              title={action.tooltip}
              onClick={action.onClick}
            >
              {icon ? (
                action.label ? (
                  <span
                    className={cn(
                      "inline-flex items-center",
                      action.size === "small" ? "mr-1" : "mr-2"
                    )}
                  >
                    {icon}
                  </span>
                ) : (
                  icon
                )
              ) : null}
              {htmlLabel ? (
                <span
                  dangerouslySetInnerHTML={{
                    __html: (action.label as { __html: string }).__html,
                  }}
                />
              ) : (
                (action.label as ReactNode)
              )}
            </GridButton>
          );
        })}
      </div>
    );
  },
};

/** Every cell renderer, keyed by the upstream type name. */
export const CELL_TYPES: Record<DataGridCellType, CellDefinition> = {
  actions: ActionsCell,
  checkbox: CheckboxCell,
  date: DateCell,
  email: EmailCell,
  graph: GraphCell,
  html: HTMLCell,
  link: LinkCell,
  number: NumberCell,
  select: SelectCell,
  tags: TagsCell,
  telephone: TelephoneCell,
  text: TextCell,
};

export const DEFAULT_CELL_TYPE: DataGridCellType = "text";

/** Common cell defaults, overridable per cell type and per field. */
export const CELL_DEFAULTS = {
  maxWidth: Infinity,
  minWidth: 20,
  resizable: true,
  sortable: false,
  sortBy: "text" as const,
  textAlign: "left" as const,
  visible: true,
  width: "auto" as const,
};

/** Normalises cell content to comparable text for sorting. */
export function cellSortText(content: unknown): string {
  if (typeof content === "string") {
    return content.toLowerCase();
  }
  if (Array.isArray(content)) {
    return content
      .map((entry) => {
        if (entry && typeof entry === "object" && "content" in entry) {
          return asString((entry as DataGridTag).content);
        }
        return asString(entry);
      })
      .join(", ")
      .toLowerCase();
  }
  if (content && typeof content === "object" && "text" in content) {
    return asString((content as { text: unknown }).text).toLowerCase();
  }
  return asString(content).toLowerCase();
}

export type { InternalField };
