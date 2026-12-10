import { useAuth } from "react-oidc-context";

/**
 * The best label we have for the signed-in user. Zitadel does not always assert
 * a name or a preferred_username, and without a fallback the menus rendered
 * "Hi, undefined".
 *
 * @author Aloento
 * @since 1.8.0
 * @version 1.0.0
 */
export function useDisplayName(fallback = "there"): string {
  const auth = useAuth();

  return auth.user?.profile.name
    || auth.user?.profile.preferred_username
    || auth.user?.profile.sub
    || fallback;
}
