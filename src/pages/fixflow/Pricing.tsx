import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { useFiksFlowT } from "@/i18n/fixflow";

const tiersByLang = {
  en: [
    { name: "Solo", price: "990 kr", period: "/ month", desc: "For single-location shops.",
      features: ["1 location", "Unlimited staff", "Bookings & repairs", "Full POS & inventory", "Warranty tracking", "Email support"], ctaLabel: "Choose Solo", ctaTo: "/checkout?plan=solo", highlight: false },
    { name: "Business", price: "3990 kr", period: "/ month", desc: "For shops with multiple locations.",
      features: ["Up to 5 locations", "Unlimited staff", "Full POS & inventory", "Customer history & insights", "Warranty tracking", "Priority support"], ctaLabel: "Choose Business", ctaTo: "/checkout?plan=business", highlight: true },
    { name: "Enterprise", price: "Custom", period: "", desc: "For chains and franchises with bespoke needs.",
      features: ["6+ locations", "SAML SSO", "Custom integrations", "Dedicated success manager", "SLA & onboarding"], ctaLabel: "Contact us", ctaTo: "/contact", highlight: false },
  ],
  no: [
    { name: "Solo", price: "990 kr", period: "/ måned", desc: "For verksteder med én avdeling.",
      features: ["1 avdeling", "Ubegrenset antall ansatte", "Booking og reparasjoner", "Full kasse og lager", "Garantistyring", "E-poststøtte"], ctaLabel: "Velg Solo", ctaTo: "/checkout?plan=solo", highlight: false },
    { name: "Business", price: "3990 kr", period: "/ måned", desc: "For verksteder med flere avdelinger.",
      features: ["Inntil 5 avdelinger", "Ubegrenset antall ansatte", "Full kasse og lager", "Kundehistorikk og innsikt", "Garantistyring", "Prioritert støtte"], ctaLabel: "Velg Business", ctaTo: "/checkout?plan=business", highlight: true },
    { name: "Enterprise", price: "Tilpasset", period: "", desc: "For kjeder og franchisetakere med spesifikke behov.",
      features: ["6+ avdelinger", "SAML SSO", "Tilpassede integrasjoner", "Dedikert kundeansvarlig", "SLA og onboarding"], ctaLabel: "Kontakt oss", ctaTo: "/contact", highlight: false },
  ],
} as const;

export default function FiksFlowPricing() {
  const { t, lang } = useFiksFlowT();
  const tiers = tiersByLang[lang];
  return (
    <section className="relative px-6 py-24 overflow-hidden">
      <div className="ff-mesh"><div className="ff-mesh-blob" /></div>
      <div className="ff-grid" />
      <div className="relative max-w-3xl mx-auto text-center">
        <div className="ff-rise inline-flex items-center gap-2 ff-chip rounded-full px-3 py-1 text-xs ff-text-muted">{t("pricing.kicker")}</div>
        <h1 className="ff-rise ff-rise-d1 mt-6 text-5xl md:text-7xl font-semibold tracking-tight leading-[0.95]">
          {t("pricing.title.1")}<br/><span className="ff-gradient-text">{t("pricing.title.2")}</span>
        </h1>
        <p className="ff-rise ff-rise-d2 mt-6 text-lg ff-text-muted">{t("pricing.sub")}</p>
      </div>

      <div className="relative max-w-6xl mx-auto mt-20 grid gap-6 md:grid-cols-3">
        {tiers.map((tier) => (
          <div
            key={tier.name}
            className={`relative rounded-2xl p-8 ${
              tier.highlight
                ? "bg-gradient-to-br from-[hsl(var(--ff-surface))] to-[hsl(var(--ff-bg-2))] border-2 border-[hsl(var(--ff-lime)/0.5)] shadow-[0_0_60px_-15px_hsl(var(--ff-lime)/0.4)]"
                : "ff-card"
            }`}
          >
            {tier.highlight && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-semibold bg-[hsl(var(--ff-lime))] text-[hsl(222_80%_8%)]">
                {t("pricing.popular")}
              </div>
            )}
            <div className="text-sm font-medium ff-text-muted uppercase tracking-wider">{tier.name}</div>
            <div className="mt-6 flex items-baseline gap-1">
              <span className={`text-5xl font-semibold tracking-tight ${tier.highlight ? "ff-gradient-text" : ""}`}>{tier.price}</span>
              <span className="text-sm ff-text-muted">{tier.period}</span>
            </div>
            <p className="mt-4 text-sm ff-text-muted">{tier.desc}</p>
            <Link
              to={tier.ctaTo}
              className={`mt-8 inline-flex w-full items-center justify-center rounded-full px-4 py-3 text-sm font-medium transition ${
                tier.highlight ? "ff-glow-btn" : "ff-ghost-btn"
              }`}
            >
              {tier.ctaLabel}
            </Link>
            <ul className="mt-8 space-y-3">
              {tier.features.map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm">
                  <Check className="h-4 w-4 mt-0.5 shrink-0 text-[hsl(var(--ff-lime))]" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}