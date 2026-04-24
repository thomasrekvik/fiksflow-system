import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Building2, Users, Wrench, MessageSquare, Search, Trash2, Settings2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

type TenantRow = {
  id: string;
  name: string;
  slug: string | null;
  plan: string;
  status: string;
  contact_email: string | null;
  contact_name: string | null;
  created_at: string;
  subscription_price_ore: number;
  discount_type: "none" | "fixed" | "percent";
  discount_value: number;
  discount_label: string | null;
  userCount: number;
  repairCount: number;
  smsCount: number;
};

const SuperTenantsTab = () => {
  const { toast } = useToast();
  const [tenants, setTenants] = useState<TenantRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  const load = async () => {
    setLoading(true);
    const { data: tens } = await supabase.from("tenants").select("*").order("created_at", { ascending: false });
    if (!tens) { setTenants([]); setLoading(false); return; }

    const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
    const enriched = await Promise.all(tens.map(async (t) => {
      const [users, repairs, sms] = await Promise.all([
        supabase.from("user_profiles").select("id", { count: "exact", head: true }).eq("tenant_id", t.id),
        supabase.from("repairs").select("id", { count: "exact", head: true }).eq("tenant_id", t.id),
        supabase.from("sms_send_log").select("id", { count: "exact", head: true }).eq("tenant_id", t.id).gte("created_at", monthStart.toISOString()).eq("status", "sent"),
      ]);
      return {
        ...t,
        userCount: users.count || 0,
        repairCount: repairs.count || 0,
        smsCount: sms.count || 0,
      } as TenantRow;
    }));
    setTenants(enriched);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("tenants").update({ status }).eq("id", id);
    if (error) { toast({ title: "Feil", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Oppdatert", description: `Bedriftsstatus: ${status}` });
    load();
  };

  const updatePlan = async (id: string, plan: string) => {
    const { error } = await supabase.from("tenants").update({ plan }).eq("id", id);
    if (error) { toast({ title: "Feil", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Plan oppdatert" });
    load();
  };

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [billingTenant, setBillingTenant] = useState<TenantRow | null>(null);
  const [billingForm, setBillingForm] = useState({
    subscription_kr: 3990,
    discount_type: "none" as "none" | "fixed" | "percent",
    discount_value: 0,
    discount_label: "",
  });
  const [savingBilling, setSavingBilling] = useState(false);

  const openBilling = (t: TenantRow) => {
    setBillingTenant(t);
    setBillingForm({
      subscription_kr: Math.round((t.subscription_price_ore ?? 0) / 100),
      discount_type: t.discount_type ?? "none",
      discount_value: Number(t.discount_value ?? 0),
      discount_label: t.discount_label ?? "",
    });
  };

  const saveBilling = async () => {
    if (!billingTenant) return;
    setSavingBilling(true);
    const { error } = await supabase.from("tenants").update({
      subscription_price_ore: Math.round(billingForm.subscription_kr * 100),
      discount_type: billingForm.discount_type,
      discount_value: billingForm.discount_type === "none" ? 0 : Number(billingForm.discount_value),
      discount_label: billingForm.discount_label || null,
    }).eq("id", billingTenant.id);
    setSavingBilling(false);
    if (error) { toast({ title: "Feil", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Fakturering oppdatert" });
    setBillingTenant(null);
    load();
  };

  const deleteTenant = async (id: string, name: string) => {
    setDeletingId(id);
    const { data, error } = await supabase.functions.invoke("delete-tenant", {
      body: { tenant_id: id },
    });
    setDeletingId(null);
    if (error || (data as any)?.error) {
      toast({
        title: "Sletting feilet",
        description: error?.message || (data as any)?.error,
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Bedrift slettet",
      description: `${name} og all tilhørende data er fjernet (${(data as any)?.deleted_users ?? 0} brukere slettet).`,
    });
    load();
  };

  const filtered = tenants.filter(t =>
    !filter || t.name.toLowerCase().includes(filter.toLowerCase()) ||
    (t.contact_email || "").toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Bedrifter</h1>
        <p className="text-sm text-muted-foreground mt-1">Alle bedrifter på plattformen ({tenants.length})</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input className="pl-10" placeholder="Søk bedrift eller e-post…" value={filter} onChange={e => setFilter(e.target.value)} />
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-lg" />)}</div>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <Building2 className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
          <p className="text-muted-foreground">Ingen bedrifter funnet.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(t => (
            <Card key={t.id} className="p-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <h3 className="font-semibold">{t.name}</h3>
                    <Badge variant={t.status === "active" ? "default" : "secondary"}>{t.status}</Badge>
                    <Badge variant="outline">{t.plan}</Badge>
                  </div>
                  {(t.contact_name || t.contact_email) && (
                    <p className="text-sm text-muted-foreground mb-2">
                      {t.contact_name}{t.contact_name && t.contact_email && " · "}{t.contact_email}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" />{t.userCount} brukere</span>
                    <span className="flex items-center gap-1"><Wrench className="h-3 w-3" />{t.repairCount} reparasjoner</span>
                    <span className="flex items-center gap-1"><MessageSquare className="h-3 w-3" />{t.smsCount} SMS denne mnd</span>
                    <span>Opprettet {new Date(t.created_at).toLocaleDateString("nb-NO")}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2 text-xs">
                    <Badge variant="outline">
                      Abo: {((t.subscription_price_ore ?? 0) / 100).toLocaleString("nb-NO")} kr/mnd
                    </Badge>
                    {t.discount_type !== "none" && Number(t.discount_value) > 0 && (
                      <Badge variant="secondary">
                        Rabatt: {t.discount_type === "percent"
                          ? `${t.discount_value}%`
                          : `${(Number(t.discount_value) / 100).toLocaleString("nb-NO")} kr`}
                        {t.discount_label ? ` – ${t.discount_label}` : ""}
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 items-center">
                  <Button size="sm" variant="outline" onClick={() => openBilling(t)} title="Fakturering">
                    <Settings2 className="h-4 w-4" />
                  </Button>
                  <Select value={t.plan} onValueChange={(v) => updatePlan(t.id, v)}>
                    <SelectTrigger className="w-32 h-9"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="trial">Trial</SelectItem>
                      <SelectItem value="standard">Standard</SelectItem>
                      <SelectItem value="pro">Pro</SelectItem>
                      <SelectItem value="enterprise">Enterprise</SelectItem>
                    </SelectContent>
                  </Select>
                  {t.status === "active" ? (
                    <Button size="sm" variant="outline" onClick={() => updateStatus(t.id, "suspended")}>Suspender</Button>
                  ) : (
                    <Button size="sm" onClick={() => updateStatus(t.id, "active")}>Aktivér</Button>
                  )}
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={deletingId === t.id}
                        title="Slett bedrift permanent"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Slette {t.name} permanent?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Dette sletter bedriften, alle reparasjoner, bookinger, lager,
                          POS-knapper, fakturaer, brukere og innstillinger. Handlingen
                          kan ikke angres.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Avbryt</AlertDialogCancel>
                        <AlertDialogAction
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          onClick={() => deleteTenant(t.id, t.name)}
                        >
                          Slett permanent
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!billingTenant} onOpenChange={(o) => !o && setBillingTenant(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Fakturering – {billingTenant?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Månedsabonnement (kr)</Label>
              <Input
                type="number"
                min={0}
                value={billingForm.subscription_kr}
                onChange={(e) => setBillingForm({ ...billingForm, subscription_kr: Number(e.target.value) })}
              />
              <p className="text-xs text-muted-foreground mt-1">Sett til 0 for å ikke fakturere abonnement.</p>
            </div>
            <div>
              <Label>Rabatt-type</Label>
              <Select
                value={billingForm.discount_type}
                onValueChange={(v) => setBillingForm({ ...billingForm, discount_type: v as any })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Ingen rabatt</SelectItem>
                  <SelectItem value="fixed">Fast beløp (kr/mnd)</SelectItem>
                  <SelectItem value="percent">Prosent (%)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {billingForm.discount_type !== "none" && (
              <>
                <div>
                  <Label>
                    {billingForm.discount_type === "percent" ? "Rabatt (%)" : "Rabatt (kr/mnd)"}
                  </Label>
                  <Input
                    type="number"
                    min={0}
                    max={billingForm.discount_type === "percent" ? 100 : undefined}
                    value={billingForm.discount_type === "percent"
                      ? billingForm.discount_value
                      : Math.round(billingForm.discount_value / 100)}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setBillingForm({
                        ...billingForm,
                        discount_value: billingForm.discount_type === "percent" ? v : v * 100,
                      });
                    }}
                  />
                  <p className="text-xs text-muted-foreground mt-1">Rabatten gjelder kun abonnement, ikke SMS.</p>
                </div>
                <div>
                  <Label>Rabatt-tekst på faktura (valgfri)</Label>
                  <Input
                    placeholder="F.eks. Lojalitetsrabatt"
                    value={billingForm.discount_label}
                    onChange={(e) => setBillingForm({ ...billingForm, discount_label: e.target.value })}
                  />
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBillingTenant(null)}>Avbryt</Button>
            <Button onClick={saveBilling} disabled={savingBilling}>Lagre</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SuperTenantsTab;