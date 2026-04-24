import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useCompany } from "@/hooks/use-company";
import { hexToHslString } from "@/lib/color";

/**
 * Applies the company's primary/accent colors to CSS variables and sets the document title.
 * Mounted once near the root so all pages pick up the dynamic branding.
 */
const BrandingApplier = () => {
  const { company } = useCompany();
  const location = useLocation();

  useEffect(() => {
    // On superadmin and FiksFlow marketing routes, never show tenant name in tab.
    const path = location.pathname;
    const isSuperadmin = path.startsWith("/superadmin");
    const isMarketing =
      path === "/" || path.startsWith("/funksjoner") || path.startsWith("/priser") ||
      path.startsWith("/kontakt") || path.startsWith("/hvordan") || path.startsWith("/bestill");

    if (isSuperadmin) {
      document.title = "FiksFlow – Superadmin";
      return;
    }
    if (isMarketing) {
      document.title = "FiksFlow – Verkstedsystem for proffer";
      return;
    }
    if (company?.name) {
      const tagline = company.tagline ? ` – ${company.tagline}` : "";
      document.title = `${company.name}${tagline}`;
    }
  }, [company?.name, company?.tagline, location.pathname]);

  return null;
};

export default BrandingApplier;
