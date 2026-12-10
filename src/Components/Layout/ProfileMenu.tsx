import { useAuth } from "react-oidc-context";
import {
  ScaleButton,
  ScaleIconUserFileUser,
  ScaleMenuFlyout,
  ScaleMenuFlyoutItem,
  ScaleMenuFlyoutList,
} from "~/Components/Scale";
import { ScaleTelekomNavItem } from "~/Components/Scale/Telekom";
import { clearDatabase } from "~/Services/DB";

/**
 * @author Aloento
 * @since 1.0.0
 * @version 0.1.1
 */
export function ProfileMenu() {
  const auth = useAuth();

  return (
    <ScaleTelekomNavItem hideOnMobile>
      <ScaleMenuFlyout>

        <div slot="trigger" className="relative">
          <ScaleButton variant="secondary" iconOnly>
            <ScaleIconUserFileUser accessibilityTitle="Menu" />
          </ScaleButton>
        </div>

        <ScaleMenuFlyoutList>
          <ScaleMenuFlyoutItem>
            Hi, {auth.user?.profile.name || auth.user?.profile.preferred_username}
          </ScaleMenuFlyoutItem>

          <ScaleMenuFlyoutItem onScaleSelect={async () => {
            await clearDatabase();
            await auth.signoutRedirect();
          }}>
            Logout
          </ScaleMenuFlyoutItem>
        </ScaleMenuFlyoutList>

      </ScaleMenuFlyout>
    </ScaleTelekomNavItem>
  );
}
