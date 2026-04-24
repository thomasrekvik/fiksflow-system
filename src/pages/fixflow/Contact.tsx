import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight } from "lucide-react";
import { useFiksFlowT } from "@/i18n/fixflow";

export default function FiksFlowContact() {
  const { t } = useFiksFlowT();
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      toast.success(t("contact.toast"));
      (e.target as HTMLFormElement).reset();
    }, 600);
  };

  return (
    <section className="relative px-6 py-24 overflow-hidden">
      <div className="ff-mesh"><div className="ff-mesh-blob" /></div>
      <div className="ff-grid" />
      <div className="relative max-w-2xl mx-auto">
        <div className="ff-rise inline-flex items-center gap-2 ff-chip rounded-full px-3 py-1 text-xs ff-text-muted mx-auto flex w-fit">{t("contact.kicker")}</div>
        <h1 className="ff-rise ff-rise-d1 mt-6 text-5xl md:text-7xl font-semibold tracking-tight text-center leading-[0.95]">
          {t("contact.title.1")}<br/><span className="ff-gradient-text">{t("contact.title.2")}</span>
        </h1>
        <p className="ff-rise ff-rise-d2 mt-6 text-lg ff-text-muted text-center">{t("contact.sub")}</p>

        <form onSubmit={onSubmit} className="ff-rise ff-rise-d3 mt-16 ff-card p-8 space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Field label={t("contact.name")} name="name" type="text" required />
            <Field label={t("contact.email")} name="email" type="email" required />
            <Field label={t("contact.company")} name="company" type="text" required />
            <Field label={t("contact.locations")} name="locations" type="number" placeholder="1" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">{t("contact.message")}</label>
            <textarea
              name="message"
              rows={5}
              className="w-full rounded-xl border border-[hsl(var(--ff-border))] bg-[hsl(var(--ff-bg-2))] px-4 py-3 text-sm text-[hsl(var(--ff-fg))] placeholder:text-[hsl(var(--ff-muted)/0.6)] focus:outline-none focus:border-[hsl(var(--ff-lime)/0.5)] focus:ring-2 focus:ring-[hsl(var(--ff-lime)/0.2)]"
              placeholder={t("contact.message.ph")}
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="ff-glow-btn inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm disabled:opacity-60"
          >
            {submitting ? t("contact.sending") : t("cta.test")} <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </section>
  );
}

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="block text-sm font-medium mb-2">{label}</label>
      <input
        {...props}
        className="w-full rounded-xl border border-[hsl(var(--ff-border))] bg-[hsl(var(--ff-bg-2))] px-4 py-3 text-sm text-[hsl(var(--ff-fg))] placeholder:text-[hsl(var(--ff-muted)/0.6)] focus:outline-none focus:border-[hsl(var(--ff-lime)/0.5)] focus:ring-2 focus:ring-[hsl(var(--ff-lime)/0.2)]"
      />
    </div>
  );
}