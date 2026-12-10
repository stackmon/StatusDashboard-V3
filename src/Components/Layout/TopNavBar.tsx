import { ODSLogo } from "@telekom-ods/react-ui-kit";
import { useAuth } from "react-oidc-context";
import { Dic } from "~/Helpers/Entities";
import { MobileMenu } from "./MobileMenu";
import { NavItem } from "./NavItem";
import { ProfileMenu } from "./ProfileMenu";
import { useNavLinks } from "./useNavLinks";

/**
 * The application shell header: ODS logo, the main navigation, the account menu
 * and the trigger for the mobile drawer. Built on the ODS logo and tokens rather
 * than ODSGlobalHeader, whose React composition API is largely deprecated in
 * 3.2.0 and cannot express this navigation without fighting it.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 0.4.0
 */
export function TopNavBar() {
  const links = useNavLinks();
  const auth = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-ods-stroke bg-ods-background">
      <div className="mx-auto flex h-16 w-full max-w-(--breakpoint-xl) items-center gap-2 px-3 md:gap-6">
        <div className="flex shrink-0 items-center gap-3">
          <ODSLogo
            href="/"
            type="primary"
            size={40}
            aria-label={`${Dic.Name} home`}
          />

          <a
            href="/"
            className="hidden rounded-ods-sm text-base font-medium text-ods-text sm:block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ods-accent"
          >
            {Dic.Name}
          </a>
        </div>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {links.map(link => <NavItem key={link.Href} {...link} />)}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          {auth.isAuthenticated && <ProfileMenu />}

          <MobileMenu links={links} />
        </div>
      </div>
    </header>
  );
}
