import { ODSLogo } from "@telekom-ods/react-ui-kit";
import { useAuth } from "react-oidc-context";
import { Dic } from "~/Helpers/Entities";
import { ScaleTelekomHeader } from "~/Components/ScaleTelekomHeader/ScaleTelekomHeader";
import { ScaleTelekomNavItem } from "~/Components/ScaleTelekomHeader/ScaleTelekomNavItem";
import { ScaleTelekomNavList } from "~/Components/ScaleTelekomHeader/ScaleTelekomNavList";
import { MobileMenu } from "./MobileMenu";
import { ProfileMenu } from "./ProfileMenu";
import { isActiveLink, useNavLinks } from "./useNavLinks";
import { useRouter } from "../Router";

/**
 * The application shell header, built on the ported Scale Telekom header: the
 * fixed magenta block with the logo, the application name in the top bar and
 * the navigation in the bottom bar.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 1.0.0
 */
export function TopNavBar() {
  const links = useNavLinks();
  const auth = useAuth();
  const { Paths } = useRouter();

  return (
    <ScaleTelekomHeader
      appName={Dic.Name}
      appNameHref="/"
      logo={
        <a
          href="/"
          aria-label={`${Dic.Name} home`}
          className="flex h-full w-full items-center justify-center bg-ods-accent"
        >
          <ODSLogo type="secondary" size={44} aria-hidden />
        </a>
      }
      functions={
        <>
          {auth.isAuthenticated ? <ProfileMenu /> : null}
          <MobileMenu links={links} />
        </>
      }
    >
      <ScaleTelekomNavList>
      {links.map(link => (
        <ScaleTelekomNavItem
          key={link.Href}
          href={link.Href}
          external={link.External}
          active={isActiveLink(link, Paths.at(0))}
        >
          {link.Label}
          {link.Badge ? <span className="ml-2 rounded-full bg-ods-accent px-1.5 text-xs text-ods-on-accent">{link.Badge}</span> : null}
        </ScaleTelekomNavItem>
      ))}
      </ScaleTelekomNavList>
    </ScaleTelekomHeader>
  );
}
