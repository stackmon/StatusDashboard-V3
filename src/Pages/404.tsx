import { ODSLoadingSpinner } from "@telekom-ods/react-ui-kit";
import { Helmet } from "react-helmet";
import { useRouter } from "~/Components/Router";
import { Dic } from "~/Helpers/Entities";

/**
 * @author Aloento
 * @since 1.0.0
 * @version 1.0.0
 */
export function NotFound() {
  const { Rep } = useRouter();
  setTimeout(() => Rep("/"), 3000);

  return <>
    <Helmet>
      <title>Redirect - Not Found - {Dic.App} {Dic.Prod}</title>
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>

    <ODSLoadingSpinner size="large" labelText="404, Redirecting..." />
  </>;
}
