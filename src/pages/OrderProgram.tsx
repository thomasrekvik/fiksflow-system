import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { ArrowLeft, CheckCircle2, Sparkles, Mail, Phone, Building2, User, MessageSquare, Hash } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const schema = z.object({
  company_name: z.string().trim().min(2, "Bedriftsnavn må fylles ut").max(100),
  contact_name: z.string().trim().min(2, "Navn må fylles ut").max(100),
  email: z.string().trim().email("Ugyldig e-post").max(255),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  org_number: z.string().trim().max(20).optional().or(z.literal("")),
  num_locations: z.coerce.number().int().min(1).max(99),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
});

const OrderProgram = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    company_name: "",
    contact_name: "",
    email: "",
    phone: "",
    org_number: "",
    num_locations: 1,
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast({ title: "Sjekk skjemaet", description: parsed.error.issues[0].message, variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.from("signups" as any).insert({
        company_name: parsed.data.company_name,
        contact_name: parsed.data.contact_name,
        email: parsed.data.email,
        phone: parsed.data.phone || null,
        org_number: parsed.data.org_number || null,
        num_locations: parsed.data.num_locations,
        message: parsed.data.message || null,
        source: "web",
      });
      if (error) throw error;
      setSubmitted(true);
    } catch (err: any) {
      toast({ title: "Kunne ikke sende", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="max-w-md w-full p-8 text-center">
          <div className="h-16 w-16 mx-auto rounded-full bg-[hsl(var(--accent-lime))]/20 flex items-center justify-center mb-4">
            <CheckCircle2 className="h-8 w-8 text-[hsl(var(--accent-lime))]" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Takk for bestillingen!</h1>
          <p className="text-muted-foreground mb-6">
            Vi har mottatt henvendelsen din og tar kontakt innen 1 virkedag for å sette opp kontoen din.
          </p>
          <Button onClick={() => navigate("/")} className="w-full">Tilbake til forsiden</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="app-mesh" />
      <div className="app-grid" />
      <div className="relative z-10 max-w-2xl mx-auto px-4 py-10">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" />Tilbake
        </Link>

        <div className="text-center mb-8">
          <div className="inline-flex h-14 w-14 rounded-xl bg-gradient-accent items-center justify-center shadow-lime-glow mb-4">
            <Sparkles className="h-7 w-7 text-[hsl(var(--accent-lime-foreground))]" strokeWidth={2.5} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Bestill FiksFlow</h1>
          <p className="text-muted-foreground mt-2">Fyll inn skjemaet — vi tar kontakt for å sette opp kontoen din.</p>
        </div>

        <Card className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="company_name" className="flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" />Bedriftsnavn *</Label>
                <Input id="company_name" required value={form.company_name}
                  onChange={e => setForm({ ...form, company_name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact_name" className="flex items-center gap-1.5"><User className="h-3.5 w-3.5" />Kontaktperson *</Label>
                <Input id="contact_name" required value={form.contact_name}
                  onChange={e => setForm({ ...form, contact_name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="org_number" className="flex items-center gap-1.5"><Hash className="h-3.5 w-3.5" />Org.nr</Label>
                <Input id="org_number" value={form.org_number}
                  onChange={e => setForm({ ...form, org_number: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" />E-post *</Label>
                <Input id="email" type="email" required value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" />Telefon</Label>
                <Input id="phone" type="tel" value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="num_locations">Antall avdelinger *</Label>
                <Input id="num_locations" type="number" min={1} max={99} required value={form.num_locations}
                  onChange={e => setForm({ ...form, num_locations: parseInt(e.target.value) || 1 })} />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="message" className="flex items-center gap-1.5"><MessageSquare className="h-3.5 w-3.5" />Melding</Label>
                <Textarea id="message" rows={4} value={form.message}
                  onChange={e => setForm({ ...form, message: e.target.value })}
                  placeholder="Fortell oss litt om behovet ditt — antall ansatte, ønsket startdato osv." />
              </div>
            </div>

            <Button type="submit" className="w-full h-12 font-semibold" disabled={loading}>
              {loading ? "Sender..." : "Send bestilling"}
            </Button>

            <p className="text-xs text-center text-muted-foreground">
              Ved å sende inn samtykker du til at vi kontakter deg om bestillingen.
            </p>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default OrderProgram;