import { ODSButton, ODSDropdownSelect, ODSTextField } from "@telekom-ods/react-ui-kit";
import dayjs from "dayjs";
import { EventStatus, EventType } from "~/Components/Event/Enums";
import { Models } from "~/Services/Status.Models";

export interface IFilterState {
  startDate: string;
  endDate: string;
  serviceName: string;
  region: string;
  eventType: string;
  eventStatus: string;
}

export interface IFilterValidation {
  startDate: string;
  endDate: string;
}

interface IEventFilters {
  filters: IFilterState;
  validation: IFilterValidation;
  regions: Models.IRegion[];
  totalEvents: number;
  filteredCount: number;
  onFiltersChange: (filters: IFilterState) => void;
  onValidationChange: (validation: IFilterValidation) => void;
  onClearFilters: () => void;
}

/**
 * The filter bar above the history table.
 *
 * @author Aloento
 * @since 1.2.0
 * @version 1.1.0
 */
export function EventFilters({
  filters,
  validation,
  regions,
  totalEvents,
  filteredCount,
  onFiltersChange,
  onValidationChange,
  onClearFilters,
}: IEventFilters) {
  function validateDates(startDate: string, endDate: string) {
    const errors = { startDate: "", endDate: "" };

    if (startDate && endDate && dayjs(startDate).isAfter(dayjs(endDate))) {
      errors.startDate = "Start date cannot be later than end date.";
    }

    onValidationChange(errors);
    return !errors.startDate && !errors.endDate;
  }

  const regionItems = [
    { label: "All Regions", value: "" },
    ...regions.map(region => ({ label: region.Name, value: region.Name })),
  ];

  const typeItems = [
    { label: "All Types", value: "" },
    ...Object.values(EventType).slice(1).map(type => ({ label: type, value: type })),
  ];

  // History excludes pending reviews by definition, so offering the filter
  // would only ever produce an empty table.
  const statusItems = [
    { label: "All Status", value: "" },
    ...Object.values(EventStatus)
      .filter(status => status !== EventStatus.PendingReview)
      .map(status => ({ label: status, value: status })),
  ];

  return (
    <section className="rounded-ods-md border border-ods-border bg-ods-surface p-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <ODSTextField
          labelText="Start Date"
          placeholderText="Select start date"
          value={filters.startDate}
          inputProps={{
            type: "date",
            onChange: (e) => {
              onFiltersChange({ ...filters, startDate: e.target.value });
              validateDates(e.target.value, filters.endDate);
            },
          }}
          supportMessageProps={validation.startDate ? { mode: "error", helperText: validation.startDate } : undefined}
        />

        <ODSTextField
          labelText="End Date"
          placeholderText="Select end date"
          value={filters.endDate}
          inputProps={{
            type: "date",
            onChange: (e) => {
              onFiltersChange({ ...filters, endDate: e.target.value });
              validateDates(filters.startDate, e.target.value);
            },
          }}
          supportMessageProps={validation.endDate ? { mode: "error", helperText: validation.endDate } : undefined}
        />

        <ODSTextField
          labelText="Service Name"
          placeholderText="Search service name"
          value={filters.serviceName}
          inputProps={{
            autoComplete: "off",
            onChange: (e) => onFiltersChange({ ...filters, serviceName: e.target.value }),
          }}
        />

        <ODSDropdownSelect
          label="Region"
          value={filters.region}
          items={regionItems}
          onValueChange={(item) => onFiltersChange({ ...filters, region: String(item.value) })}
        />

        <ODSDropdownSelect
          label="Event Type"
          value={filters.eventType}
          items={typeItems}
          onValueChange={(item) => onFiltersChange({ ...filters, eventType: String(item.value) })}
        />

        <ODSDropdownSelect
          label="Event Status"
          value={filters.eventStatus}
          items={statusItems}
          onValueChange={(item) => onFiltersChange({ ...filters, eventStatus: String(item.value) })}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ods-text-recessive">
          Found {filteredCount} events, {totalEvents - filteredCount} filtered out
        </p>

        <ODSButton variant="secondary" size="small" label="Clear Filters" onClick={onClearFilters} />
      </div>
    </section>
  );
}
