import { ScaleTelekomFooter, ScaleTelekomFooterContent } from "@telekom/scale-components-react";

/**
 * @author Aloento
 * @since 1.0.0
 * @version 0.2.0
 */
export function PageFooter() {
  return (
    <ScaleTelekomFooter slot="footer" type="minimal" className="mt-auto pt-8" data-mode="dark">
      <ScaleTelekomFooterContent>
        <span slot="notice"> © T-Systems International GmbH </span>
        <ul slot="navigation">
          <li>
            <a href="https://www.t-cloud-public.com/en/imprint">Imprint</a>
          </li>
          <li>
            <a href="https://www.t-cloud-public.com/en/data-privacy">Data privacy</a>
          </li>
          <li>
            <a href="https://www.t-cloud-public.com/en/disclaimer-of-liability">Disclaimer of liability</a>
          </li>
          <li>
            <a href="https://www.t-cloud-public.com/en/contact">Contact</a>
          </li>
        </ul>
      </ScaleTelekomFooterContent>
    </ScaleTelekomFooter>
  );
}
