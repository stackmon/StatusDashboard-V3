import { chain } from "lodash";
import { useMemo } from "react";
import {
  ScaleTelekomHeader,
  ScaleTelekomNavItem,
  ScaleTelekomNavList,
} from "~/Components/Scale/Telekom";
import { EventStatus } from "~/Components/Event/Enums";
import { Dic } from "~/Helpers/Entities";
import { useStatus } from "~/Services/Status";
import { Authorized, CanApprove, CanCreate, useCurrentUserId } from "../Auth/With";
import { MobileMenu } from "./MobileMenu";
import { NavItem } from "./NavItem";
import { ProfileMenu } from "./ProfileMenu";

/**
 * @author Aloento
 * @since 1.0.0
 * @version 0.3.0
 */
export function TopNavBar() {
  const { DB } = useStatus();
  const currentUserId = useCurrentUserId();

  const pendingCount = useMemo(() => chain(DB.Events)
    .filter(e => e.Status === EventStatus.PendingReview)
    .value().length, [DB]);

  const ownPendingCount = useMemo(() => chain(DB.Events)
    .filter(e => e.Status === EventStatus.PendingReview && e.Creator === currentUserId)
    .value().length, [DB, currentUserId]);

  return (
    <ScaleTelekomHeader
      appName={Dic.Name}
      appNameLink="/"
      logoHref="/"
      slot="header"
      type="slim">

      <ScaleTelekomNavList aria-label="Main Navigation Links" slot="main-nav">
        <NavItem Href="/History" Label="History" />

        <NavItem Href="/Availability" Label="Availability" />

        <ScaleTelekomNavItem aria-label="Docs">
          <a href="https://docs.otc.t-systems.com/status-dashboard/index.html" target="_black">
            Docs
          </a>
        </ScaleTelekomNavItem>

        <Authorized rules={CanCreate}>
          <NavItem Href="/NewEvent" Label="New Event" />
        </Authorized>

        <Authorized rules={(roles) => pendingCount > 0 && CanApprove(roles)}>
          <NavItem Href="/Reviews" Label={`Reviews: ${pendingCount}`} />
        </Authorized>

        <Authorized rules={(roles) => ownPendingCount > 0 && CanCreate(roles) && !CanApprove(roles)}>
          <NavItem Href="/Reviews" Label="Reviews" />
        </Authorized>
      </ScaleTelekomNavList>

      <ScaleTelekomNavList alignment="right" aria-label="Functions Menu" slot="functions" variant="functions">
        <Authorized>
          <ProfileMenu />
        </Authorized>
        <MobileMenu />
      </ScaleTelekomNavList>

    </ScaleTelekomHeader>
  );
}
