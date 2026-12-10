import { ODSLogo } from "@telekom-ods/react-ui-kit";
import { useAuth } from "react-oidc-context";
import { Dic } from "~/Helpers/Entities";
import { MobileMenu } from "./MobileMenu";
import { NavItem } from "./NavItem";
import { ProfileMenu } from "./ProfileMenu";
import { useNavLinks } from "./useNavLinks";

/**
 * The application shell header: the magenta brand block, the main navigation,
 * the account menu and the trigger for the mobile drawer. Built on the ODS logo
 * and tokens rather than ODSGlobalHeader, whose React composition API is largely
 * deprecated in 3.2.0 and cannot express this navigation without fighting it.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 0.5.0
 */
export function TopNavBar() {
  const links = useNavLinks();
  const auth = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-black/5 bg-ods-card">
      <div className="mx-auto flex h-16 w-full max-w-(--breakpoint-xl) items-stretch gap-2 md:gap-7">
        {/* The brand block runs the full height of the bar, as it does on Telekom pages. */}
        <a
          href="/"
          aria-label={`${Dic.Name} home`}
          className="flex w-[68px] shrink-0 items-center justify-center bg-ods-accent transition-colors hover:bg-[color-mix(in_srgb,var(--colours-basic-accent)_88%,black)]"
        >
          <ODSLogo type="secondary" size={30} aria-hidden />
        </a>

        <a
          href="/"
          className="hidden shrink-0 items-center rounded-ods-sm text-[0.9375rem] font-medium text-ods-text sm:flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-accent"
        >
          {Dic.Name}
        </a>

        <nav aria-label="Main navigation" className="hidden items-center gap-0.5 md:flex">
          {links.map(link => <NavItem key={link.Href} {...link} />)}
        </nav>

        <div className="ml-auto flex items-center gap-1 pr-3">
          {auth.isAuthenticated && <ProfileMenu />}

          <MobileMenu links={links} />
        </div>
      </div>
    </header>
  );
}
