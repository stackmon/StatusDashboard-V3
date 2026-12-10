import {
  ScaleIconActionMenu,
  ScaleTelekomMobileFlyoutCanvas,
  ScaleTelekomMobileMenu,
  ScaleTelekomMobileMenuItem,
  ScaleTelekomNavFlyout,
  ScaleTelekomNavItem,
} from "~/Components/Scale";
import { chain } from "lodash";
import { useMemo } from "react";
import { useAuth } from "react-oidc-context";
import { EventStatus } from "~/Components/Event/Enums";
import { clearDatabase } from "~/Services/DB";
import { useStatus } from "~/Services/Status";
import { Authorized, CanApprove, CanCreate, useCurrentUserId } from "../Auth/With";

/**
 * @author Aloento
 * @since 1.0.0
 * @version 0.3.0
 */
export function MobileMenu() {
  const auth = useAuth();
  const { DB } = useStatus();
  const currentUserId = useCurrentUserId();

  const pendingCount = useMemo(() => chain(DB.Events)
    .filter(e => e.Status === EventStatus.PendingReview)
    .value().length, [DB]);

  const ownPendingCount = useMemo(() => chain(DB.Events)
    .filter(e => e.Status === EventStatus.PendingReview && e.Creator === currentUserId)
    .value().length, [DB, currentUserId]);

  return (
    <ScaleTelekomNavItem hideOnDesktop>
      <button>
        <ScaleIconActionMenu accessibilityTitle="Menu" />
      </button>

      <ScaleTelekomNavFlyout>
        <ScaleTelekomMobileFlyoutCanvas>
          <ScaleTelekomMobileMenu slot="mobile-main-nav">

            <ScaleTelekomMobileMenuItem>
              <a href="/History">History</a>
            </ScaleTelekomMobileMenuItem>

            <ScaleTelekomMobileMenuItem>
              <a href="/Availability">Availability</a>
            </ScaleTelekomMobileMenuItem>

            <ScaleTelekomMobileMenuItem>
              <a href="https://docs.otc.t-systems.com/status-dashboard/index.html" target="_black">
                Docs
              </a>
            </ScaleTelekomMobileMenuItem>

            <Authorized>
              <Authorized rules={CanCreate}>
                <ScaleTelekomMobileMenuItem>
                  <a href="/NewEvent">New Event</a>
                </ScaleTelekomMobileMenuItem>
              </Authorized>

              <Authorized rules={(roles) => {
                return pendingCount > 0 && CanApprove(roles);
              }}>
                <ScaleTelekomMobileMenuItem>
                  <a href="/Reviews">Reviews: {pendingCount}</a>
                </ScaleTelekomMobileMenuItem>
              </Authorized>

              <Authorized rules={(roles) => {
                return ownPendingCount > 0 && CanCreate(roles) && !CanApprove(roles);
              }}>
                <ScaleTelekomMobileMenuItem>
                  <a href="/Reviews">Reviews</a>
                </ScaleTelekomMobileMenuItem>
              </Authorized>

              <ScaleTelekomMobileMenuItem onScaleSetMenuItemActive={async () => {
                await clearDatabase();
                await auth.signoutRedirect();
              }}>
                Logout {auth.user?.profile.name || auth.user?.profile.preferred_username}
              </ScaleTelekomMobileMenuItem>
            </Authorized>
          </ScaleTelekomMobileMenu>
        </ScaleTelekomMobileFlyoutCanvas>
      </ScaleTelekomNavFlyout>
    </ScaleTelekomNavItem>
  );
}
