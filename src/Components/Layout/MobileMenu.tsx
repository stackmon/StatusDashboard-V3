import { ODSClose, ODSLogout, ODSMenu } from "@telekom-ods/react-icons";
import { useState } from "react";
import { useAuth } from "react-oidc-context";
import { cn } from "~/Components/Ui/cn";
import { IconButton } from "~/Components/Ui/IconButton";
import { Sheet } from "~/Components/Ui/Sheet";
import { clearDatabase } from "~/Services/DB";
import { useRouter } from "../Router";
import type { NavLink } from "./useNavLinks";

interface IMobileMenu {
  links: NavLink[];
}

/**
 * The drawer that carries the same navigation as the desktop bar on narrow
 * viewports. Radix Dialog supplies the modal behaviour; nothing here re-implements
 * a focus trap.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 0.4.0
 */
export function MobileMenu({ links }: IMobileMenu) {
  const [open, setOpen] = useState(false);
  const auth = useAuth();
  const { Paths } = useRouter();
  const path = Paths.at(0);
  const name = auth.user?.profile.name || auth.user?.profile.preferred_username;

  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
      title="Navigation"
      trigger={
        <IconButton className="md:hidden" aria-label="Open navigation menu">
          <ODSMenu className="size-6" aria-hidden />
        </IconButton>
      }
    >
      <div className="flex items-center justify-between px-5 py-3">
        <span className="text-sm font-medium text-ods-text-recessive">Menu</span>
        <IconButton aria-label="Close navigation menu" onClick={() => setOpen(false)}>
          <ODSClose className="size-5" aria-hidden />
        </IconButton>
      </div>

      <nav aria-label="Main navigation" className="flex flex-col gap-1 px-3">
        {links.map(link => {
          const segment = link.Href.replace(/^\//, "").split("/")[0];
          const active = !link.External && path === segment;

          return (
            <a
              key={link.Href}
              href={link.Href}
              target={link.External ? "_blank" : undefined}
              rel={link.External ? "noreferrer" : undefined}
              aria-current={active ? "page" : undefined}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-2 rounded-ods-sm px-3 py-3 text-base font-medium transition-colors",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-accent",
                active ? "bg-ods-surface-subtle text-ods-text" : "text-ods-text-recessive hover:bg-ods-surface-subtle hover:text-ods-text"
              )}
            >
              {link.Label}
              {link.Badge ? (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-ods-full bg-ods-accent px-1.5 text-xs font-medium text-ods-on-accent">
                  {link.Badge}
                </span>
              ) : null}
            </a>
          );
        })}
      </nav>

      {auth.isAuthenticated && (
        <div className="mt-auto border-t border-ods-stroke p-3">
          <p className="truncate px-3 pb-2 text-sm text-ods-text-recessive">Hi, {name}</p>

          <button
            type="button"
            onClick={async () => {
              await clearDatabase();
              await auth.signoutRedirect();
            }}
            className={cn(
              "flex w-full items-center gap-2 rounded-ods-sm px-3 py-3 text-left text-base font-medium text-ods-text",
              "transition-colors hover:bg-ods-surface-subtle",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-accent"
            )}
          >
            <ODSLogout className="size-5" aria-hidden />
            Logout
          </button>
        </div>
      )}
    </Sheet>
  );
}
