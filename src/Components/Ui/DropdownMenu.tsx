import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { cn } from "./cn";

/**
 * Radix DropdownMenu, dressed in ODS tokens. Radix owns the focus trap, the
 * typeahead, the portal and the collision handling; this file owns the look and
 * the 150 ms open/close motion that the ODS design language asks for.
 *
 * @author Aloento
 * @since 1.8.0
 * @version 1.0.0
 */
export const DropdownMenu = Dropdown.Root;
export const DropdownMenuTrigger = Dropdown.Trigger;

export function DropdownMenuContent({ className, align = "end", sideOffset = 6, ...rest }: Dropdown.DropdownMenuContentProps) {
  return (
    <Dropdown.Portal>
      <Dropdown.Content
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "z-50 min-w-56 rounded-ods-md border border-ods-stroke bg-ods-surface p-1",
          "shadow-[0_16px_40px_-16px_rgba(15,23,42,0.32)]",
          "origin-[var(--radix-dropdown-menu-content-transform-origin)]",
          "data-[state=open]:animate-ods-pop-in data-[state=closed]:animate-ods-pop-out",
          className
        )}
        {...rest}
      />
    </Dropdown.Portal>
  );
}

export function DropdownMenuItem({ className, ...rest }: Dropdown.DropdownMenuItemProps) {
  return (
    <Dropdown.Item
      className={cn(
        "flex cursor-pointer select-none items-center gap-2 rounded-ods-sm px-3 py-2 text-sm text-ods-text",
        "outline-none transition-colors data-[highlighted]:bg-ods-surface-subtle",
        "data-[disabled]:pointer-events-none data-[disabled]:text-ods-text-recessive",
        className
      )}
      {...rest}
    />
  );
}

export function DropdownMenuLabel({ className, ...rest }: Dropdown.DropdownMenuLabelProps) {
  return (
    <Dropdown.Label
      className={cn("block px-3 pb-1 pt-2 text-xs font-medium text-ods-text-recessive", className)}
      {...rest}
    />
  );
}

export function DropdownMenuSeparator({ className, ...rest }: Dropdown.DropdownMenuSeparatorProps) {
  return <Dropdown.Separator className={cn("my-1 h-px bg-ods-stroke-subtle", className)} {...rest} />;
}
