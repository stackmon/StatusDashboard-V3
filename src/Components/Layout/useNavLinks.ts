import { chain } from "lodash";
import { useMemo } from "react";
import { useAuth } from "react-oidc-context";
import { EventStatus } from "~/Components/Event/Enums";
import { useStatus } from "~/Services/Status";
import { CanApprove, CanCreate, useCurrentUserId, useRoles } from "../Auth/With";

export interface NavLink {
  Href: string;
  Label: string;
  /** Count shown as a pill next to the label. */
  Badge?: number;
  External?: boolean;
}

const DocsLink: NavLink = {
  Href: "https://docs.otc.t-systems.com/status-dashboard/index.html",
  Label: "Docs",
  External: true,
};

/**
 * The one place that decides which navigation entries exist. The desktop bar
 * and the mobile drawer both read from here, so the two can never drift apart
 * the way the previous Scale header and mobile menu had.
 *
 * @author Aloento
 * @since 1.8.0
 * @version 1.0.0
 */
/**
 * Whether a navigation entry is the current page. External links are never
 * active, and the comparison only looks at the first path segment so a detail
 * page keeps its section marked.
 *
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export function isActiveLink(link: NavLink, path: string | undefined): boolean {
  if (link.External || !path) return false;

  return link.Href.replace(/^\//, "").split("/")[0] === path;
}

/**
 * @author Aloento
 * @since 2.0.0
 * @version 0.1.0
 */
export function useNavLinks(): NavLink[] {
  const { DB } = useStatus();
  const auth = useAuth();
  const roles = useRoles();
  const currentUserId = useCurrentUserId();

  return useMemo(() => {
    const links: NavLink[] = [
      { Href: "/History", Label: "History" },
      { Href: "/Availability", Label: "Availability" },
      DocsLink,
    ];

    if (!auth.isAuthenticated) {
      return links;
    }

    const pending = chain(DB.Events)
      .filter(e => e.Status === EventStatus.PendingReview)
      .value().length;

    const ownPending = chain(DB.Events)
      .filter(e => e.Status === EventStatus.PendingReview && e.Creator === currentUserId)
      .value().length;

    if (CanCreate(roles)) {
      links.push({ Href: "/NewEvent", Label: "New Event" });
    }

    if (pending > 0 && CanApprove(roles)) {
      links.push({ Href: "/Reviews", Label: "Reviews", Badge: pending });
    } else if (ownPending > 0 && CanCreate(roles) && !CanApprove(roles)) {
      links.push({ Href: "/Reviews", Label: "Reviews" });
    }

    return links;
  }, [DB, roles, currentUserId, auth.isAuthenticated]);
}
