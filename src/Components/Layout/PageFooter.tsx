import { ODSFooter, ODSFooterMenuItem } from "@telekom-ods/react-ui-kit";

const links = [
  { text: "Imprint", href: "https://www.t-cloud-public.com/en/imprint" },
  { text: "Data privacy", href: "https://www.t-cloud-public.com/en/data-privacy" },
  { text: "Disclaimer of liability", href: "https://www.t-cloud-public.com/en/disclaimer-of-liability" },
  { text: "Contact", href: "https://www.t-cloud-public.com/en/contact" },
];

/**
 * The ODS footer for every page.
 *
 * @author Aloento
 * @since 1.0.0
 * @version 0.3.0
 */
export function PageFooter() {
  return (
    <div className="mt-auto pt-8">
      <ODSFooter
        variant="standard"
        logoProps={{ type: "secondary", size: 36 }}
        copyrightText="© T-Systems International GmbH"
      >
        {links.map(link => (
          <ODSFooterMenuItem key={link.href} text={link.text} href={link.href} />
        ))}
      </ODSFooter>
    </div>
  );
}
