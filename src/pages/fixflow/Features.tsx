import { Wrench, Calendar, ShoppingCart, Package, Users, BarChart3, MapPin, Bell, Shield, Camera, MessageSquare, FileText } from "lucide-react";
import { useFiksFlowT } from "@/i18n/fixflow";

type Lang = "en" | "no";

const groupsByLang: Record<Lang, { title: string; Icon: typeof Wrench; items: { Icon: typeof Wrench; title: string; body: string }[] }[]> = {
  en: [
    { title: "Repairs", Icon: Wrench, items: [
      { Icon: FileText, title: "Status timeline", body: "Non-linear status flow with full audit trail and customer-facing tracking page." },
      { Icon: Camera, title: "Photo documentation", body: "Capture device condition at intake. Internal and customer-visible photos." },
      { Icon: Shield, title: "Warranty tracking", body: "Per-part warranty rules and automatic expiry calculation." },
    ]},
    { title: "Front of house", Icon: ShoppingCart, items: [
      { Icon: Calendar, title: "Online bookings", body: "Customers book repair appointments. You convert them into orders manually." },
      { Icon: ShoppingCart, title: "Configurable POS", body: "Build your counter UI with sections, tabs, and product buttons that match your shelves." },
      { Icon: MessageSquare, title: "Internal chat", body: "Coordinate across locations and shifts without leaving the app." },
    ]},
    { title: "Operations", Icon: Package, items: [
      { Icon: Package, title: "Two warehouses", body: "Separate parts and accessories stock with their own category trees." },
      { Icon: MapPin, title: "Multi-location", body: "Per-location pricing, availability, and stock — manage your whole chain." },
      { Icon: Bell, title: "Reorder alerts", body: "Low-stock notifications and supplier-linked goods receipts." },
    ]},
    { title: "Customers & insight", Icon: Users, items: [
      { Icon: Users, title: "Customer history", body: "Every repair, purchase, and interaction stored against the phone number." },
      { Icon: BarChart3, title: "Dashboards", body: "Live revenue, repair throughput, and team activity at a glance." },
      { Icon: Shield, title: "Lost customer reasons", body: "Track why deals don't close and turn the data into action." },
    ]},
  ],
  no: [
    { title: "Reparasjoner", Icon: Wrench, items: [
      { Icon: FileText, title: "Statusflyt", body: "Fleksibel statusflyt med full historikk og kundevennlig sporingsside." },
      { Icon: Camera, title: "Bildedokumentasjon", body: "Dokumenter enhetens tilstand ved innlevering. Interne og kundesynlige bilder." },
      { Icon: Shield, title: "Garantistyring", body: "Garanti per del med automatisk utløpsberegning." },
    ]},
    { title: "Front mot kunde", Icon: ShoppingCart, items: [
      { Icon: Calendar, title: "Nettbooking", body: "Kunder booker time. Du konverterer til arbeidsordre manuelt." },
      { Icon: ShoppingCart, title: "Tilpassbar kasse", body: "Bygg kassesystemet med seksjoner, faner og knapper som matcher hyllene." },
      { Icon: MessageSquare, title: "Intern chat", body: "Koordiner mellom avdelinger og skift uten å forlate appen." },
    ]},
    { title: "Drift", Icon: Package, items: [
      { Icon: Package, title: "To lagre", body: "Separat lager for deler og tilbehør med egne kategoritrær." },
      { Icon: MapPin, title: "Flere avdelinger", body: "Pris, tilgjengelighet og lager per avdeling — styr hele kjeden." },
      { Icon: Bell, title: "Bestillingsvarsler", body: "Varsler ved lav beholdning og leverandørkoblede varemottak." },
    ]},
    { title: "Kunder og innsikt", Icon: Users, items: [
      { Icon: Users, title: "Kundehistorikk", body: "Hver reparasjon, kjøp og interaksjon lagret på telefonnummeret." },
      { Icon: BarChart3, title: "Dashboards", body: "Live omsetning, gjennomstrømning og teamaktivitet på ett sted." },
      { Icon: Shield, title: "Tapte kunder", body: "Spor hvorfor salg glipper og bruk dataen til handling." },
    ]},
  ],
};

export default function FiksFlowFeatures() {
  const { t, lang } = useFiksFlowT();
  const groups = groupsByLang[lang];
  return (
    <section className="relative px-6 py-24 overflow-hidden">
      <div className="ff-mesh"><div className="ff-mesh-blob" /></div>
      <div className="ff-grid" />
      <div className="relative max-w-3xl mx-auto text-center">
        <div className="ff-rise inline-flex items-center gap-2 ff-chip rounded-full px-3 py-1 text-xs ff-text-muted">{t("features.kicker")}</div>
        <h1 className="ff-rise ff-rise-d1 mt-6 text-5xl md:text-7xl font-semibold tracking-tight leading-[0.95]">
          {t("features.title.1")}<br/><span className="ff-gradient-text">{t("features.title.2")}</span>
        </h1>
        <p className="ff-rise ff-rise-d2 mt-6 text-lg ff-text-muted">{t("features.sub")}</p>
      </div>

      <div className="relative max-w-6xl mx-auto mt-24 space-y-20">
        {groups.map((g) => (
          <div key={g.title}>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[hsl(var(--ff-lime)/0.12)] border border-[hsl(var(--ff-lime)/0.3)]">
                <g.Icon className="h-4 w-4 text-[hsl(var(--ff-lime))]" strokeWidth={1.75} />
              </span>
              <h2 className="text-2xl font-semibold tracking-tight">{g.title}</h2>
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {g.items.map((it) => (
                <div key={it.title} className="ff-card p-6">
                  <it.Icon className="h-5 w-5 text-[hsl(var(--ff-lime))]" strokeWidth={1.75} />
                  <div className="mt-4 font-medium">{it.title}</div>
                  <p className="mt-2 text-sm ff-text-muted leading-relaxed">{it.body}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}