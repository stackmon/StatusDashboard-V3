import { ODSLogo } from "@telekom-ods/react-ui-kit";
import { useAuth } from "react-oidc-context";
import { Dic } from "~/Helpers/Entities";
import { MobileMenu } from "./MobileMenu";
import { NavItem } from "./NavItem";
import { ProfileMenu } from "./ProfileMenu";
import { useNavLinks } from "./useNavLinks";

/**
 * The application shell header, matched to the Scale dashboard: a 96px bar with
 * a full-height magenta brand block, the application name in small magenta type
 * above the main navigation, and the page surface running underneath.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 0.6.0
 */
export function TopNavBar() {
  const links = useNavLinks();
  const auth = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-black/5 bg-zinc-50">
      <div className="flex h-24 items-stretch">
        <a
          href="/"
          aria-label={`${Dic.Name} home`}
          className="flex w-24 shrink-0 items-center justify-center bg-ods-accent transition-colors hover:bg-[color-mix(in_srgb,var(--colours-basic-accent)_90%,black)]"
        >
          <ODSLogo type="secondary" size={44} aria-hidden />
        </a>

        <div className="flex min-w-0 flex-col justify-between py-3 pl-6 sm:pl-[106px]">
          {/* The brand magenta at 12px lands just under 4.5:1 on the page surface;
              this darker shade keeps the hue and clears AA. */}
          <a href="/" className="w-fit rounded-ods-sm text-xs font-bold text-[#C2005F]">
            {Dic.Name}
          </a>

          <nav aria-label="Main navigation" className="hidden items-center gap-10 md:flex">
            {links.map(link => <NavItem key={link.Href} {...link} />)}
          </nav>
        </div>

        <div className="ml-auto flex items-center gap-2 pr-4 md:pr-6">
          {auth.isAuthenticated && <ProfileMenu />}
          <MobileMenu links={links} />
        </div>
      </div>
    </header>
  );
}
