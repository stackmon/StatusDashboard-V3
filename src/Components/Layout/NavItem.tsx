import { cn } from "~/Components/Ui/cn";
import { useRouter } from "../Router";
import type { NavLink } from "./useNavLinks";

interface INavItem extends NavLink {
  onNavigate?: () => void;
}

/**
 * One entry of the desktop main navigation. The active entry is marked with
 * aria-current as well as the accent underline, so the state is not colour-only.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 0.2.0
 */
export function NavItem({ Href, Label, Badge, External, onNavigate }: INavItem) {
  const { Paths } = useRouter();
  const path = Paths.at(0);

  const segment = Href.replace(/^\//, "").split("/")[0];
  const active = !External && path === segment;

  return (
    <a
      href={Href}
      target={External ? "_blank" : undefined}
      rel={External ? "noreferrer" : undefined}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
      className={cn(
        "relative flex h-16 items-center gap-2 rounded-ods-sm px-3 text-base font-medium transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-accent",
        active ? "text-ods-text" : "text-ods-text-recessive hover:text-ods-text",
        "after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-t-full after:bg-ods-accent after:transition-opacity",
        active ? "after:opacity-100" : "after:opacity-0 hover:after:opacity-30"
      )}
    >
      {Label}
      {Badge ? (
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-ods-full bg-ods-accent px-1.5 text-xs font-medium text-ods-on-accent">
          {Badge}
        </span>
      ) : null}
    </a>
  );
}
