import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { Check, ArrowRight, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const PLANS = {
  solo: { name: "Solo", price: "990 kr", period: "/ måned" },
  business: { name: "Business", price: "3990 kr", period: "/ måned" },
} as const;

type PlanKey = keyof typeof PLANS;

export default function FiksFlowCheckout() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const planParam = (params.get("plan") ?? "solo") as PlanKey;
  const plan = PLANS[planParam] ? planParam : "solo";
  const planInfo = PLANS[plan];

  const [companyName, setCompanyName] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [orgNumber, setOrgNumber] = useState("");
  const [numLocations, setNumLocations] = useState(1);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!companyName || !fullName || !email) return;
    setSubmitting(true);
    try {
      const { error } = await supabase.from("signups").insert({
        company_name: companyName,
        contact_name: fullName,
        email,
        phone: phone || null,
        org_number: orgNumber || null,
        num_locations: numLocations,
        message: message || null,
        source: `checkout:${plan}`,
        status: "new",
      });
      if (error) throw error;
      setSubmitted(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Noe gikk galt");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <section className="relative px-6 py-24 overflow-hidden min-h-[80vh]">
        <div className="ff-mesh"><div className="ff-mesh-blob" /></div>
        <div className="ff-grid" />
        <div className="relative max-w-xl mx-auto">
          <div className="ff-card rounded-2xl p-10">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-[hsl(var(--ff-lime)/0.2)] mb-6">
              <Check className="h-8 w-8 text-[hsl(var(--ff-lime))]" />
            </div>
            <h1 className="text-3xl font-semibold tracking-tight">Takk for bestillingen! 🎉</h1>
            <p className="mt-3 ff-text-muted">
              Vi har mottatt bestillingen din for <strong style={{ color: 'hsl(var(--ff-fg))' }}>{planInfo.name}</strong>-pakken.
              Vi tar kontakt på <strong style={{ color: 'hsl(var(--ff-fg))' }}>{email}</strong> innen kort tid for å sette opp kontoen din.
            </p>

            <div className="mt-6 rounded-lg border border-[hsl(var(--ff-lime)/0.3)] bg-[hsl(var(--ff-lime)/0.08)] p-4 text-xs ff-text-muted">
              💡 Du får ingen faktura før kontoen er aktivert. Registrerer du deg midt i måneden, er resten av måneden gratis.
            </div>

            <button
              onClick={() => navigate("/")}
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-medium ff-glow-btn"
            >
              Tilbake til forsiden <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative px-6 py-24 overflow-hidden">
      <div className="ff-mesh"><div className="ff-mesh-blob" /></div>
      <div className="ff-grid" />
      <div className="relative max-w-xl mx-auto">
        <Link to="/pricing" className="text-sm ff-text-muted hover:text-foreground transition">
          ← Tilbake til priser
        </Link>
        <div className="mt-6 ff-card rounded-2xl p-10">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="text-sm font-medium ff-text-muted uppercase tracking-wider">Valgt pakke</div>
              <div className="mt-1 text-2xl font-semibold">{planInfo.name}</div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-semibold ff-gradient-text">{planInfo.price}</div>
              <div className="text-xs ff-text-muted">{planInfo.period}</div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs uppercase tracking-wider ff-text-muted mb-2">Bedriftsnavn</label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full rounded-lg border border-[hsl(var(--ff-border))] bg-[hsl(var(--ff-surface))] px-4 py-3 text-sm focus:outline-none focus:border-[hsl(var(--ff-lime))]"
                placeholder="Ola's Verksted AS"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider ff-text-muted mb-2">Org.nr (valgfritt)</label>
                <input
                  type="text"
                  value={orgNumber}
                  onChange={(e) => setOrgNumber(e.target.value)}
                  className="w-full rounded-lg border border-[hsl(var(--ff-border))] bg-[hsl(var(--ff-surface))] px-4 py-3 text-sm focus:outline-none focus:border-[hsl(var(--ff-lime))]"
                  placeholder="123456789"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider ff-text-muted mb-2">Antall avdelinger</label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={numLocations}
                  onChange={(e) => setNumLocations(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full rounded-lg border border-[hsl(var(--ff-border))] bg-[hsl(var(--ff-surface))] px-4 py-3 text-sm focus:outline-none focus:border-[hsl(var(--ff-lime))]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider ff-text-muted mb-2">Ditt navn</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-[hsl(var(--ff-border))] bg-[hsl(var(--ff-surface))] px-4 py-3 text-sm focus:outline-none focus:border-[hsl(var(--ff-lime))]"
                placeholder="Ola Nordmann"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider ff-text-muted mb-2">E-post</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-[hsl(var(--ff-border))] bg-[hsl(var(--ff-surface))] px-4 py-3 text-sm focus:outline-none focus:border-[hsl(var(--ff-lime))]"
                  placeholder="ola@verksted.no"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider ff-text-muted mb-2">Telefon</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-lg border border-[hsl(var(--ff-border))] bg-[hsl(var(--ff-surface))] px-4 py-3 text-sm focus:outline-none focus:border-[hsl(var(--ff-lime))]"
                  placeholder="+47 999 99 999"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider ff-text-muted mb-2">Melding (valgfritt)</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-[hsl(var(--ff-border))] bg-[hsl(var(--ff-surface))] px-4 py-3 text-sm focus:outline-none focus:border-[hsl(var(--ff-lime))]"
                placeholder="Spesielle ønsker, spørsmål, eller ekstra info..."
              />
            </div>

            <div className="rounded-lg border border-[hsl(var(--ff-border))] bg-[hsl(var(--ff-bg-2))] p-4 text-xs ff-text-muted">
              ✉️ <strong className="text-foreground">Vi tar kontakt:</strong> Etter bestilling tar vi kontakt for å sette opp kontoen din. Faktura kommer den 1. hver måned — gratis ut inneværende måned.
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold ff-glow-btn disabled:opacity-50"
            >
              {submitting ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Behandler...</>
              ) : (
                <>Send bestilling <ArrowRight className="h-4 w-4" /></>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}