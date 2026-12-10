import { ODSLogout, ODSUser } from "@telekom-ods/react-icons";
import { useAuth } from "react-oidc-context";
import { IconButton } from "~/Components/Ui/IconButton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/Components/Ui/DropdownMenu";
import { clearDatabase } from "~/Services/DB";
import { useDisplayName } from "../Auth/useDisplayName";

/**
 * The account menu in the header. Radix DropdownMenu provides the menu button
 * semantics, the roving focus and the portal; the surface is ODS.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 0.2.0
 */
export function ProfileMenu() {
  const auth = useAuth();
  const name = useDisplayName();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton aria-label="Account menu">
          <ODSUser className="size-6" aria-hidden />
        </IconButton>
      </DropdownMenuTrigger>

      <DropdownMenuContent>
        <DropdownMenuLabel>Signed in as</DropdownMenuLabel>
        <p className="truncate px-3 pb-2 text-sm font-medium text-ods-text">{name}</p>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onSelect={async () => {
            await clearDatabase();
            await auth.signoutRedirect();
          }}
        >
          <ODSLogout className="size-4" aria-hidden />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
