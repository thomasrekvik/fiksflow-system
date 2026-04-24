import { useFiksFlowT } from "@/i18n/fixflow";

const stepsByLang = {
  en: [
    { n: "01", title: "Customer books online", body: "Your customer reserves a repair slot through your branded booking page." },
    { n: "02", title: "You confirm and intake", body: "Convert the booking into a work order, document the device, and assign a technician." },
    { n: "03", title: "Track the repair", body: "Move through statuses — diagnose, parts, repair, QA — with timestamps and notes." },
    { n: "04", title: "Notify the customer", body: "Customers follow progress on a live tracking page with their reference number." },
    { n: "05", title: "Close at the counter", body: "Hand over the device, ring it up at the POS, and trigger warranty automatically." },
  ],
  no: [
    { n: "01", title: "Kunden booker på nett", body: "Kunden reserverer reparasjonstid via din profilerte bookingside." },
    { n: "02", title: "Du bekrefter og leverer inn", body: "Konverter bookingen til arbeidsordre, dokumenter enheten og tildel en tekniker." },
    { n: "03", title: "Følg reparasjonen", body: "Beveg deg gjennom statuser — diagnose, deler, reparasjon, QA — med tidsstempler og notater." },
    { n: "04", title: "Varsle kunden", body: "Kunden følger fremgangen på en live sporingsside med referansenummeret sitt." },
    { n: "05", title: "Avslutt i kassen", body: "Lever ut enheten, slå den inn på kassen og utløs garanti automatisk." },
  ],
} as const;

export default function FiksFlowHowItWorks() {
  const { t, lang } = useFiksFlowT();
  const steps = stepsByLang[lang];
  return (
    <section className="relative px-6 py-24 overflow-hidden">
      <div className="ff-mesh"><div className="ff-mesh-blob" /></div>
      <div className="ff-grid" />
      <div className="relative max-w-3xl mx-auto text-center">
        <div className="ff-rise inline-flex items-center gap-2 ff-chip rounded-full px-3 py-1 text-xs ff-text-muted">{t("how.kicker")}</div>
        <h1 className="ff-rise ff-rise-d1 mt-6 text-5xl md:text-7xl font-semibold tracking-tight leading-[0.95]">
          {t("how.title.1")}<br/><span className="ff-gradient-text">{t("how.title.2")}</span>
        </h1>
        <p className="ff-rise ff-rise-d2 mt-6 text-lg ff-text-muted">{t("how.sub")}</p>
      </div>

      <div className="relative max-w-3xl mx-auto mt-24">
        <div className="absolute left-[28px] top-2 bottom-2 w-px bg-gradient-to-b from-[hsl(var(--ff-lime))] via-[hsl(var(--ff-blue))] to-transparent" />
        <ol className="space-y-8">
          {steps.map((s) => (
            <li key={s.n} className="relative grid grid-cols-[auto_1fr] gap-6 items-start">
              <div className="relative z-10 h-14 w-14 rounded-2xl bg-[hsl(var(--ff-surface))] border border-[hsl(var(--ff-border))] flex items-center justify-center font-mono text-sm text-[hsl(var(--ff-lime))] shadow-[0_0_30px_-10px_hsl(var(--ff-lime)/0.4)]">
                {s.n}
              </div>
              <div className="ff-card p-6">
                <div className="text-xl font-semibold tracking-tight">{s.title}</div>
                <p className="mt-2 ff-text-muted leading-relaxed">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}