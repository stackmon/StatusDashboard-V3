import { cn } from "~/Components/Ui/cn";
import { useRouter } from "../Router";
import { isActiveLink, type NavLink } from "./useNavLinks";

interface INavItem extends NavLink {
  className?: string;
}

/**
 * One entry of the desktop main navigation: plain type with a magenta rule
 * under the active entry, plus aria-current so the state is not colour-only.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 0.5.0
 */
export function NavItem({ Href, Label, Badge, External, className }: INavItem) {
  const { Paths } = useRouter();
  const active = isActiveLink({ Href, Label, Badge, External }, Paths.at(0));

  return (
    <a
      href={Href}
      target={External ? "_blank" : undefined}
      rel={External ? "noreferrer" : undefined}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex items-center gap-2 rounded-ods-sm pb-1 text-base text-ods-text transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-accent",
        active
          ? "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-ods-accent"
          : "text-ods-text-recessive hover:text-ods-text",
        className
      )}
    >
      {Label}
      {Badge ? (
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ods-accent px-1.5 text-xs font-medium text-ods-on-accent">
          {Badge}
        </span>
      ) : null}
    </a>
  );
}
