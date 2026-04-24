import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type Lang = "en" | "no";

export const LANGUAGES: { code: Lang; label: string; flag: string }[] = [
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "no", label: "Norsk", flag: "🇳🇴" },
];

type Dict = Record<string, string>;

const en: Dict = {
  // Nav
  "nav.home": "Home",
  "nav.features": "Features",
  "nav.how": "How it works",
  "nav.pricing": "Pricing",
  "nav.contact": "Contact",
  "cta.test": "Test for free",
  "cta.see_features": "See features",

  // Home / hero
  "hero.badge": "Free during beta — no credit card required",
  "hero.title.1": "The OS for the",
  "hero.title.2": "modern repair shop.",
  "hero.sub": "Bookings, repairs, point of sale and inventory — finally unified in one workspace your whole team will actually love.",
  "hero.bullet.nocc": "No credit card",
  "hero.bullet.setup": "5-minute setup",
  "hero.bullet.cancel": "Cancel anytime",
  "hero.bullet.offline": "Works offline",

  // Mockup
  "mock.active": "Active repairs",
  "mock.trend": "+24% this week",
  "mock.today": "Today",
  "mock.week": "Week",
  "mock.month": "Month",
  "mock.pickup": "Sarah picked up",
  "mock.pickup.sub": "iPhone 15 Pro · 2 min ago",

  // Sections
  "trusted": "Trusted by repair shops worldwide",
  "section.everything": "Everything in one place",
  "section.title.1": "One workspace.",
  "section.title.2": "Every workflow.",
  "feature.repairs.title": "Repair tracking that actually scales",
  "feature.repairs.body": "Non-linear status flow, photo documentation, parts allocation, warranty automation. Every device from intake to handover with zero ambiguity.",
  "status.diagnose": "Diagnose",
  "status.parts": "Parts ordered",
  "status.repair": "In repair",
  "status.ready": "Ready for pickup",
  "feature.bookings.title": "Bookings",
  "feature.bookings.body": "Branded online booking. Convert to work orders in one click.",
  "feature.pos.title": "Point of Sale",
  "feature.pos.body": "Configurable counter UI built for speed.",
  "feature.inventory.title": "Inventory",
  "feature.inventory.body": "Per-location stock, suppliers, reorder alerts.",
  "feature.insights.title": "Insights",
  "feature.insights.body": "Live revenue, throughput, and lost-customer reasons.",

  // Stats
  "stat.devices": "Devices repaired",
  "stat.ontime": "On-time pickup",
  "stat.setup": "Setup time",
  "stat.tracking": "Customer tracking",

  // CTA
  "cta.run.1": "Run your shop the",
  "cta.run.2": "way it deserves.",
  "cta.run.sub": "Set up in minutes. Free during beta. No credit card required.",

  // Deep dive sections (home)
  "dive.repairs.kicker": "Repairs",
  "dive.repairs.title.1": "Every device,",
  "dive.repairs.title.2": "fully accounted for.",
  "dive.repairs.sub": "From intake photos to warranty expiry — nothing slips through the cracks. Customers get a live tracking page. Your team gets clarity.",
  "dive.repairs.f1.t": "Photo intake",
  "dive.repairs.f1.b": "Document device condition the moment it hits the counter. Internal + customer-visible.",
  "dive.repairs.f2.t": "Non-linear status",
  "dive.repairs.f2.b": "Skip ahead, jump back, branch — your workflow, not a rigid funnel.",
  "dive.repairs.f3.t": "Parts & warranty",
  "dive.repairs.f3.b": "Allocate parts directly from stock. Warranty calculated automatically per part.",
  "dive.repairs.f4.t": "Public tracking",
  "dive.repairs.f4.b": "Customers follow progress on a branded page. No more 'is it ready?' calls.",

  "dive.pos.kicker": "Point of Sale",
  "dive.pos.title.1": "A counter UI",
  "dive.pos.title.2": "shaped like your shop.",
  "dive.pos.sub": "Build sections, tabs, and product buttons that mirror your shelves. Cashiers ring up sales in under three taps.",
  "dive.pos.f1.t": "Configurable layout",
  "dive.pos.f2.t": "Per-location pricing",
  "dive.pos.f3.t": "Lost-customer logging",
  "dive.pos.f4.t": "Barcode + manual",

  "dive.inv.kicker": "Inventory",
  "dive.inv.title.1": "Two warehouses.",
  "dive.inv.title.2": "Zero spreadsheets.",
  "dive.inv.sub": "Parts and accessories live in their own warehouses with independent category trees, suppliers, and reorder rules.",
  "dive.inv.f1.t": "Per-location stock",
  "dive.inv.f1.b": "See exactly what's where, in real time.",
  "dive.inv.f2.t": "Goods receipts",
  "dive.inv.f2.b": "Receive against supplier orders. Stock updates instantly.",
  "dive.inv.f3.t": "Inventory counts",
  "dive.inv.f3.b": "Run physical counts by category, with discrepancy reports.",
  "dive.inv.f4.t": "Reorder alerts",
  "dive.inv.f4.b": "Get pinged the moment stock drops below your threshold.",

  "dive.book.kicker": "Bookings",
  "dive.book.title.1": "Customers book.",
  "dive.book.title.2": "You stay in control.",
  "dive.book.sub": "Online bookings come in as proposals — never as confirmed orders. You decide what becomes a work order, and when.",
  "dive.book.f1.t": "Branded booking page",
  "dive.book.f2.t": "Photo uploads from customer",
  "dive.book.f3.t": "Convert to repair in one click",
  "dive.book.f4.t": "Cancellation reasons logged",

  // How it works
  "home.how.kicker": "How it works",
  "home.how.title.1": "From walk-in",
  "home.how.title.2": "to handover.",
  "home.how.sub": "Four steps. Same flow every time. Your whole team on the same page.",
  "home.how.s1.t": "Intake",
  "home.how.s1.b": "Scan or create the customer. Snap photos. Generate a 5-digit reference.",
  "home.how.s2.t": "Diagnose & quote",
  "home.how.s2.b": "Add notes, allocate parts, send an estimate. Customer gets a tracking link.",
  "home.how.s3.t": "Repair",
  "home.how.s3.b": "Move through statuses, log internal notes, document the fix.",
  "home.how.s4.t": "Handover & warranty",
  "home.how.s4.b": "Mark ready, take payment, print receipt. Warranty starts automatically.",

  // Why
  "home.why.kicker": "Why FiksFlow",
  "home.why.title.1": "Built by people who've",
  "home.why.title.2": "actually run a shop.",
  "home.why.b1.t": "Multi-location native",
  "home.why.b1.b": "One install, every branch. Stock, pricing and bookings per location.",
  "home.why.b2.t": "Made for repair, not retail",
  "home.why.b2.b": "Status flows, IMEI, warranty per part — features no generic POS will ever ship.",
  "home.why.b3.t": "Norwegian first",
  "home.why.b3.b": "Built and tested in Nordic shops. Multi-language, locale-aware.",
  "home.why.b4.t": "Honest pricing",
  "home.why.b4.b": "Pay per shop. No per-ticket fees. Free during beta.",

  // Testimonial
  "home.quote": "FiksFlow replaced three separate tools and a wall of post-it notes. We can finally see the whole shop at once.",
  "home.quote.author": "Marcus, RepairHub",

  // Pricing teaser
  "home.price.kicker": "Pricing",
  "home.price.title.1": "One price.",
  "home.price.title.2": "Per shop. Per month.",
  "home.price.sub": "No per-ticket fees. No surprise charges. Free for the entire beta.",
  "home.price.beta": "Beta",
  "home.price.beta.desc": "Full access. Free until launch.",
  "home.price.std": "Standard",
  "home.price.std.desc": "Everything you need. After launch.",
  "home.price.cta": "See full pricing",

  // FAQ
  "home.faq.kicker": "FAQ",
  "home.faq.title": "Questions, answered.",
  "home.faq.q1": "How long does setup take?",
  "home.faq.a1": "Most shops are running in under 10 minutes. Import your products via CSV or add them as you go.",
  "home.faq.q2": "Does it work offline?",
  "home.faq.a2": "Yes. The point of sale keeps working when the internet drops, and syncs the moment it's back.",
  "home.faq.q3": "Can I run multiple locations?",
  "home.faq.a3": "Absolutely. Per-location stock, pricing, store hours and bookings — all out of the box.",
  "home.faq.q4": "What about my data?",
  "home.faq.a4": "It's yours. Full export anytime. Hosted in the EU.",
  "home.faq.q5": "Do you support Norwegian receipts?",
  "home.faq.a5": "Yes — currency, VAT, locale, store info, all configurable per shop.",

  // Footer
  "footer.tagline": "The operating system for modern repair shops. Bookings, repairs, point of sale, and inventory — unified.",
  "footer.product": "Product",
  "footer.company": "Company",
  "footer.privacy": "Privacy",
  "footer.terms": "Terms",
  "footer.rights": "All rights reserved.",
  "footer.crafted": "Crafted for repair professionals.",

  // Features page
  "features.kicker": "Features",
  "features.title.1": "Built for the way",
  "features.title.2": "shops actually work.",
  "features.sub": "Every feature is shaped by real repair professionals — designed to remove friction, not add it.",

  // How it works
  "how.kicker": "How it works",
  "how.title.1": "From booking",
  "how.title.2": "to handover.",
  "how.sub": "A single, predictable workflow your whole team can follow.",

  // Pricing
  "pricing.kicker": "Pricing",
  "pricing.title.1": "Simple,",
  "pricing.title.2": "honest pricing.",
  "pricing.sub": "Pay per shop. No per-ticket fees. Cancel anytime.",
  "pricing.popular": "Most popular",
  "pricing.contact": "Contact sales",

  // Contact
  "contact.kicker": "Get started",
  "contact.title.1": "Test FiksFlow",
  "contact.title.2": "for free.",
  "contact.sub": "Tell us about your shop. We'll spin up a free workspace and walk you through it personally.",
  "contact.name": "Full name",
  "contact.email": "Work email",
  "contact.company": "Company",
  "contact.locations": "Locations",
  "contact.message": "Tell us about your shop",
  "contact.message.ph": "What do you currently use? What's missing?",
  "contact.sending": "Sending…",
  "contact.toast": "Thanks! We'll be in touch shortly.",
};

const no: Dict = {
  // Nav
  "nav.home": "Hjem",
  "nav.features": "Funksjoner",
  "nav.how": "Slik fungerer det",
  "nav.pricing": "Priser",
  "nav.contact": "Kontakt",
  "cta.test": "Test gratis",
  "cta.see_features": "Se funksjoner",

  // Hero
  "hero.badge": "Gratis i beta — ingen kortinformasjon",
  "hero.title.1": "Operativsystemet for",
  "hero.title.2": "det moderne verkstedet.",
  "hero.sub": "Booking, reparasjoner, kasse og lager — endelig samlet i ett arbeidsrom hele teamet vil elske.",
  "hero.bullet.nocc": "Uten kort",
  "hero.bullet.setup": "5 minutters oppsett",
  "hero.bullet.cancel": "Avbryt når du vil",
  "hero.bullet.offline": "Fungerer offline",

  // Mockup
  "mock.active": "Aktive reparasjoner",
  "mock.trend": "+24 % denne uka",
  "mock.today": "I dag",
  "mock.week": "Uke",
  "mock.month": "Måned",
  "mock.pickup": "Sarah hentet",
  "mock.pickup.sub": "iPhone 15 Pro · 2 min siden",

  // Sections
  "trusted": "Brukt av verksteder over hele verden",
  "section.everything": "Alt på ett sted",
  "section.title.1": "Ett arbeidsrom.",
  "section.title.2": "All arbeidsflyt.",
  "feature.repairs.title": "Reparasjonshåndtering som faktisk skalerer",
  "feature.repairs.body": "Fleksibel statusflyt, bildedokumentasjon, deletildeling, automatisk garanti. Hver enhet fra innlevering til utlevering — uten tvetydigheter.",
  "status.diagnose": "Diagnose",
  "status.parts": "Deler bestilt",
  "status.repair": "Under reparasjon",
  "status.ready": "Klar til henting",
  "feature.bookings.title": "Booking",
  "feature.bookings.body": "Profilert nettbooking. Konverter til arbeidsordre med ett klikk.",
  "feature.pos.title": "Kassesystem",
  "feature.pos.body": "Tilpassbar kasse bygget for fart.",
  "feature.inventory.title": "Lager",
  "feature.inventory.body": "Lager per avdeling, leverandører og varsler ved lav beholdning.",
  "feature.insights.title": "Innsikt",
  "feature.insights.body": "Live omsetning, gjennomstrømning og tapte kundeårsaker.",

  // Stats
  "stat.devices": "Reparerte enheter",
  "stat.ontime": "Henting i tide",
  "stat.setup": "Oppsettstid",
  "stat.tracking": "Kundesporing",

  // CTA
  "cta.run.1": "Drift verkstedet",
  "cta.run.2": "slik det fortjener.",
  "cta.run.sub": "Sett opp på minutter. Gratis i beta. Ingen kortinformasjon.",

  // Deep dive sections (home)
  "dive.repairs.kicker": "Reparasjoner",
  "dive.repairs.title.1": "Hver enhet,",
  "dive.repairs.title.2": "fullstendig dokumentert.",
  "dive.repairs.sub": "Fra innleveringsbilder til garantiutløp — ingenting faller mellom stolene. Kunder får live sporing. Teamet får oversikt.",
  "dive.repairs.f1.t": "Bilder ved innlevering",
  "dive.repairs.f1.b": "Dokumenter tilstanden i det enheten kommer over disken. Interne + kundesynlige.",
  "dive.repairs.f2.t": "Fleksibel statusflyt",
  "dive.repairs.f2.b": "Hopp fram, gå tilbake, forgren — din arbeidsflyt, ikke en stiv trakt.",
  "dive.repairs.f3.t": "Deler og garanti",
  "dive.repairs.f3.b": "Tildel deler direkte fra lager. Garanti regnes ut automatisk per del.",
  "dive.repairs.f4.t": "Offentlig sporing",
  "dive.repairs.f4.b": "Kunder følger fremdriften på en profilert side. Slutt på «er den ferdig?»-telefoner.",

  "dive.pos.kicker": "Kassesystem",
  "dive.pos.title.1": "En kasse",
  "dive.pos.title.2": "formet som butikken din.",
  "dive.pos.sub": "Bygg seksjoner, faner og produktknapper som speiler hyllene. Kasserere fullfører salg på under tre trykk.",
  "dive.pos.f1.t": "Tilpassbart oppsett",
  "dive.pos.f2.t": "Pris per avdeling",
  "dive.pos.f3.t": "Logging av tapte kunder",
  "dive.pos.f4.t": "Strekkode + manuelt",

  "dive.inv.kicker": "Lager",
  "dive.inv.title.1": "To lagre.",
  "dive.inv.title.2": "Null regneark.",
  "dive.inv.sub": "Deler og tilbehør har egne lagre med separate kategoritrær, leverandører og bestillingsregler.",
  "dive.inv.f1.t": "Lager per avdeling",
  "dive.inv.f1.b": "Se nøyaktig hva som er hvor, i sanntid.",
  "dive.inv.f2.t": "Varemottak",
  "dive.inv.f2.b": "Motta varer mot leverandørordre. Lageret oppdateres umiddelbart.",
  "dive.inv.f3.t": "Varetelling",
  "dive.inv.f3.b": "Kjør fysisk telling per kategori med avviksrapport.",
  "dive.inv.f4.t": "Bestillingsvarsler",
  "dive.inv.f4.b": "Få varsel i det beholdningen faller under terskelen.",

  "dive.book.kicker": "Booking",
  "dive.book.title.1": "Kunder bestiller.",
  "dive.book.title.2": "Du har kontroll.",
  "dive.book.sub": "Nettbookinger kommer inn som forslag — aldri som bekreftede ordre. Du bestemmer hva som blir arbeidsordre, og når.",
  "dive.book.f1.t": "Profilert booking-side",
  "dive.book.f2.t": "Bildeopplasting fra kunde",
  "dive.book.f3.t": "Konverter til reparasjon med ett klikk",
  "dive.book.f4.t": "Avbestillingsårsaker logges",

  // How it works
  "home.how.kicker": "Slik fungerer det",
  "home.how.title.1": "Fra innlevering",
  "home.how.title.2": "til utlevering.",
  "home.how.sub": "Fire steg. Samme flyt hver gang. Hele teamet på samme side.",
  "home.how.s1.t": "Innlevering",
  "home.how.s1.b": "Skann eller opprett kunde. Ta bilder. Generer 5-sifret referanse.",
  "home.how.s2.t": "Diagnose og tilbud",
  "home.how.s2.b": "Legg til notater, tildel deler, send estimat. Kunden får sporingslenke.",
  "home.how.s3.t": "Reparasjon",
  "home.how.s3.b": "Beveg deg gjennom statuser, logg interne notater, dokumenter løsningen.",
  "home.how.s4.t": "Utlevering og garanti",
  "home.how.s4.b": "Marker klar, ta betalt, skriv ut kvittering. Garantien starter automatisk.",

  // Why
  "home.why.kicker": "Hvorfor FiksFlow",
  "home.why.title.1": "Bygget av folk som",
  "home.why.title.2": "faktisk har drevet verksted.",
  "home.why.b1.t": "Multi-avdeling fra start",
  "home.why.b1.b": "Én installasjon, alle filialer. Lager, pris og booking per avdeling.",
  "home.why.b2.t": "Laget for reparasjon, ikke detaljhandel",
  "home.why.b2.b": "Statusflyt, IMEI, garanti per del — funksjoner ingen generisk kasse vil ha.",
  "home.why.b3.t": "Norsk først",
  "home.why.b3.b": "Bygget og testet i nordiske verksteder. Flerspråklig, lokaltilpasset.",
  "home.why.b4.t": "Ærlig prising",
  "home.why.b4.b": "Betal per verksted. Ingen gebyr per sak. Gratis i beta.",

  // Testimonial
  "home.quote": "FiksFlow erstattet tre separate verktøy og en vegg med post-it-lapper. Endelig ser vi hele verkstedet på én skjerm.",
  "home.quote.author": "Marcus, RepairHub",

  // Pricing teaser
  "home.price.kicker": "Priser",
  "home.price.title.1": "Én pris.",
  "home.price.title.2": "Per verksted. Per måned.",
  "home.price.sub": "Ingen gebyr per sak. Ingen overraskelser. Gratis hele beta-perioden.",
  "home.price.beta": "Beta",
  "home.price.beta.desc": "Full tilgang. Gratis fram til lansering.",
  "home.price.std": "Standard",
  "home.price.std.desc": "Alt du trenger. Etter lansering.",
  "home.price.cta": "Se full prising",

  // FAQ
  "home.faq.kicker": "FAQ",
  "home.faq.title": "Spørsmål, besvart.",
  "home.faq.q1": "Hvor lang tid tar oppsettet?",
  "home.faq.a1": "De fleste verksteder er i gang på under 10 minutter. Importer produkter via CSV eller legg dem inn etter hvert.",
  "home.faq.q2": "Fungerer det offline?",
  "home.faq.a2": "Ja. Kassen fortsetter å fungere når nettet går, og synker så snart det er tilbake.",
  "home.faq.q3": "Kan jeg drifte flere avdelinger?",
  "home.faq.a3": "Absolutt. Lager, pris, åpningstider og booking per avdeling — rett ut av boksen.",
  "home.faq.q4": "Hva med dataene mine?",
  "home.faq.a4": "De er dine. Full eksport når som helst. Driftet i EU.",
  "home.faq.q5": "Støtter dere norske kvitteringer?",
  "home.faq.a5": "Ja — valuta, MVA, språk og bedriftsinfo, alt konfigurerbart per verksted.",

  // Footer
  "footer.tagline": "Operativsystemet for moderne verksteder. Booking, reparasjoner, kasse og lager — samlet.",
  "footer.product": "Produkt",
  "footer.company": "Selskap",
  "footer.privacy": "Personvern",
  "footer.terms": "Vilkår",
  "footer.rights": "Alle rettigheter reservert.",
  "footer.crafted": "Laget for verkstedsprofesjonelle.",

  // Features page
  "features.kicker": "Funksjoner",
  "features.title.1": "Bygget for hvordan",
  "features.title.2": "verksteder faktisk jobber.",
  "features.sub": "Hver funksjon er formet av ekte reparasjonsproffer — laget for å fjerne friksjon, ikke skape den.",

  // How it works
  "how.kicker": "Slik fungerer det",
  "how.title.1": "Fra booking",
  "how.title.2": "til utlevering.",
  "how.sub": "Én forutsigbar arbeidsflyt hele teamet kan følge.",

  // Pricing
  "pricing.kicker": "Priser",
  "pricing.title.1": "Enkel,",
  "pricing.title.2": "ærlig prising.",
  "pricing.sub": "Betal per verksted. Ingen gebyr per sak. Avbryt når du vil.",
  "pricing.popular": "Mest populær",
  "pricing.contact": "Kontakt salg",

  // Contact
  "contact.kicker": "Kom i gang",
  "contact.title.1": "Test FiksFlow",
  "contact.title.2": "gratis.",
  "contact.sub": "Fortell oss om verkstedet ditt. Vi setter opp et gratis arbeidsrom og viser deg rundt personlig.",
  "contact.name": "Fullt navn",
  "contact.email": "Jobb-e-post",
  "contact.company": "Selskap",
  "contact.locations": "Avdelinger",
  "contact.message": "Fortell oss om verkstedet",
  "contact.message.ph": "Hva bruker du i dag? Hva mangler?",
  "contact.sending": "Sender…",
  "contact.toast": "Takk! Vi tar kontakt snart.",
};

const dictionaries: Record<Lang, Dict> = { en, no };

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (key: string) => string };
const FiksFlowI18nContext = createContext<Ctx | null>(null);

const STORAGE_KEY = "fixflow.lang";

function detectInitial(): Lang {
  if (typeof window === "undefined") return "en";
  const stored = localStorage.getItem(STORAGE_KEY) as Lang | null;
  if (stored && dictionaries[stored]) return stored;
  const browser = navigator.language?.toLowerCase() ?? "";
  if (browser.startsWith("nb") || browser.startsWith("nn") || browser.startsWith("no")) return "no";
  return "en";
}

export function FiksFlowI18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => detectInitial());

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (l: Lang) => setLangState(l);
  const t = (key: string) => dictionaries[lang][key] ?? dictionaries.en[key] ?? key;

  return (
    <FiksFlowI18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </FiksFlowI18nContext.Provider>
  );
}

export function useFiksFlowT() {
  const ctx = useContext(FiksFlowI18nContext);
  if (!ctx) throw new Error("useFiksFlowT must be used inside FiksFlowI18nProvider");
  return ctx;
}