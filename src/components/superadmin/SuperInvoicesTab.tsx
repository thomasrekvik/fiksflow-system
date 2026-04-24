import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { FileText, Download, Send, CheckCircle2, RefreshCw, Eye, Trash2, Bell, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { formatOre } from "@/lib/formatHelpers";

interface Invoice {
  id: string;
  tenant_id: string;
  invoice_number: string | null;
  status: string;
  total_ore: number;
  currency: string;
  period_start: string;
  period_end: string;
  issue_date: string;
  due_date: string;
  billing_mode: string;
  location_name: string | null;
  sent_at: string | null;
  paid_at: string | null;
  reminder_count?: number;
  last_reminder_at?: string | null;
  reminder_fee_ore?: number;
  tenant_name?: string;
}

const formatKr = (ore: number) => formatOre(ore);

const STATUS_BADGES: Record<string, { label: string; variant: "default" | "secondary" | "outline" | "destructive" }> = {
  draft: { label: "Kladd", variant: "outline" },
  sent: { label: "Sendt", variant: "secondary" },
  paid: { label: "Betalt", variant: "default" },
  overdue: { label: "Forfalt", variant: "destructive" },
};

const SuperInvoicesTab = () => {
  const { toast } = useToast();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [reminderInvoice, setReminderInvoice] = useState<Invoice | null>(null);
  const [chargeFee, setChargeFee] = useState(false);
  const [isFinalNotice, setIsFinalNotice] = useState(false);
  const [reminderBusy, setReminderBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("invoices")
      .select("*, tenants(name)")
      .order("created_at", { ascending: false });
    if (error) {
      toast({ title: "Kunne ikke laste fakturaer", description: error.message, variant: "destructive" });
      setLoading(false); return;
    }
    setInvoices((data ?? []).map((i: any) => ({ ...i, tenant_name: i.tenants?.name })));
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-monthly-invoices", { body: {} });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      const created = (data as any)?.created?.length ?? 0;
      const skipped = (data as any)?.skipped?.length ?? 0;
      toast({ title: `${created} faktura(er) opprettet`, description: `${skipped} hoppet over` });
      load();
    } catch (err: any) {
      toast({ title: "Generering feilet", description: err.message, variant: "destructive" });
    } finally { setGenerating(false); }
  };

  const handlePreview = async (id: string) => {
    try {
      const { data, error } = await supabase.functions.invoke("get-invoice-pdf", { body: { invoice_id: id } });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      const base64 = (data as any).pdf_base64;
      const blob = new Blob([Uint8Array.from(atob(base64), c => c.charCodeAt(0))], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url); setPreviewOpen(true);
    } catch (err: any) {
      toast({ title: "PDF feilet", description: err.message, variant: "destructive" });
    }
  };

  const handleDownload = async (id: string, num: string | null) => {
    try {
      const { data, error } = await supabase.functions.invoke("get-invoice-pdf", { body: { invoice_id: id } });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      const base64 = (data as any).pdf_base64;
      const blob = new Blob([Uint8Array.from(atob(base64), c => c.charCodeAt(0))], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = (data as any).filename || `faktura-${num || id.slice(0, 8)}.pdf`;
      a.click(); URL.revokeObjectURL(url);
    } catch (err: any) {
      toast({ title: "Nedlasting feilet", description: err.message, variant: "destructive" });
    }
  };

  const handleSend = async (id: string) => {
    if (!confirm("Send fakturaen og merk som sendt?")) return;
    try {
      const { data, error } = await supabase.functions.invoke("send-invoice", { body: { invoice_id: id } });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      toast({ title: "Faktura sendt", description: (data as any)?.recipient });
      load();
    } catch (err: any) {
      toast({ title: "Sending feilet", description: err.message, variant: "destructive" });
    }
  };

  const handleMarkPaid = async (id: string) => {
    const { error } = await supabase.from("invoices").update({ status: "paid", paid_at: new Date().toISOString() }).eq("id", id);
    if (error) { toast({ title: "Feilet", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Markert som betalt" });
    load();
  };

  const handleDelete = async (inv: Invoice) => {
    if (inv.status !== "draft") {
      toast({ title: "Kan ikke slette", description: "Bare kladd-fakturaer kan slettes. Marker som betalt eller la den stå.", variant: "destructive" });
      return;
    }
    if (!confirm(`Slette faktura ${inv.invoice_number ?? "(kladd)"}? Dette kan ikke angres.`)) return;
    const { error: itemErr } = await supabase.from("invoice_items").delete().eq("invoice_id", inv.id);
    if (itemErr) { toast({ title: "Feilet", description: itemErr.message, variant: "destructive" }); return; }
    const { error } = await supabase.from("invoices").delete().eq("id", inv.id);
    if (error) { toast({ title: "Feilet", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Faktura slettet" });
    load();
  };

  const handleResend = async (inv: Invoice) => {
    if (!confirm(`Sende faktura ${inv.invoice_number ?? ""} på nytt til samme mottaker?`)) return;
    try {
      const { data, error } = await supabase.functions.invoke("send-invoice", { body: { invoice_id: inv.id } });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      toast({ title: "Faktura sendt på nytt", description: (data as any)?.recipient });
      load();
    } catch (err: any) {
      toast({ title: "Sending feilet", description: err.message, variant: "destructive" });
    }
  };

  const openReminder = (inv: Invoice) => {
    setReminderInvoice(inv);
    const daysOverdue = Math.floor((Date.now() - new Date(inv.due_date).getTime()) / 86400000);
    setChargeFee(daysOverdue >= 14 && (inv.reminder_count ?? 0) < 2);
    setIsFinalNotice((inv.reminder_count ?? 0) >= 1);
  };

  const sendReminder = async () => {
    if (!reminderInvoice) return;
    setReminderBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke("send-reminder", {
        body: { invoice_id: reminderInvoice.id, charge_fee: chargeFee, is_final_notice: isFinalNotice },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      toast({
        title: isFinalNotice ? "Inkassovarsel sendt" : "Purring sendt",
        description: chargeFee ? `Gebyr 38 kr lagt til. Nytt totalbeløp: kr ${formatOre((data as any).new_total_ore)}` : "Uten gebyr",
      });
      setReminderInvoice(null);
      load();
    } catch (err: any) {
      toast({ title: "Purring feilet", description: err.message, variant: "destructive" });
    } finally {
      setReminderBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Fakturering</h1>
          <p className="text-sm text-muted-foreground mt-1">Generer, send og spor månedsfakturaer</p>
        </div>
        <Button onClick={handleGenerate} disabled={generating}>
          <RefreshCw className={`h-4 w-4 mr-2 ${generating ? "animate-spin" : ""}`} />
          Generer for forrige måned
        </Button>
      </div>

      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="text-left px-4 py-3">Fakturanr</th>
              <th className="text-left px-4 py-3">Bedrift</th>
              <th className="text-left px-4 py-3">Periode</th>
              <th className="text-left px-4 py-3">Modus</th>
              <th className="text-right px-4 py-3">Beløp</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-right px-4 py-3">Handlinger</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">Laster...</td></tr>
            ) : invoices.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                Ingen fakturaer ennå. Klikk "Generer" for å lage for forrige måned.
              </td></tr>
            ) : invoices.map(inv => {
              const badge = STATUS_BADGES[inv.status] ?? STATUS_BADGES.draft;
              return (
                <tr key={inv.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-mono text-xs">{inv.invoice_number ?? `(kladd) ${inv.id.slice(0, 8)}`}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{inv.tenant_name}</div>
                    {inv.location_name && <div className="text-xs text-muted-foreground">{inv.location_name}</div>}
                  </td>
                  <td className="px-4 py-3 text-xs">{inv.period_start} – {inv.period_end}</td>
                  <td className="px-4 py-3 text-xs">{inv.billing_mode === "per_location" ? "Per avd." : "Samlet"}</td>
                  <td className="px-4 py-3 text-right font-medium">{formatKr(inv.total_ore)} {inv.currency}</td>
                  <td className="px-4 py-3"><Badge variant={badge.variant}>{badge.label}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={() => handlePreview(inv.id)} title="Forhåndsvis"><Eye className="h-4 w-4" /></Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDownload(inv.id, inv.invoice_number)} title="Last ned"><Download className="h-4 w-4" /></Button>
                      {inv.status === "draft" && <Button size="sm" variant="ghost" onClick={() => handleSend(inv.id)} title="Send"><Send className="h-4 w-4" /></Button>}
                      {(inv.status === "sent" || inv.status === "overdue") && (
                        <>
                          <Button size="sm" variant="ghost" onClick={() => handleResend(inv)} title="Send på nytt"><Send className="h-4 w-4" /></Button>
                          <Button size="sm" variant="ghost" onClick={() => openReminder(inv)} title={`Send purring${inv.reminder_count ? ` (${inv.reminder_count}/2 sendt)` : ""}`} disabled={(inv.reminder_count ?? 0) >= 2}>
                            <Bell className="h-4 w-4 text-amber-600" />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => handleMarkPaid(inv.id)} title="Marker betalt"><CheckCircle2 className="h-4 w-4 text-green-600" /></Button>
                        </>
                      )}
                      {inv.status === "draft" && (
                        <Button size="sm" variant="ghost" onClick={() => handleDelete(inv)} title="Slett kladd"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      <Dialog open={previewOpen} onOpenChange={(o) => { setPreviewOpen(o); if (!o && previewUrl) { URL.revokeObjectURL(previewUrl); setPreviewUrl(null); } }}>
        <DialogContent className="max-w-4xl h-[85vh]">
          <DialogHeader><DialogTitle>Faktura-forhåndsvisning</DialogTitle></DialogHeader>
          {previewUrl && <iframe src={previewUrl} className="w-full h-full rounded border" title="Faktura PDF" />}
        </DialogContent>
      </Dialog>

      <Dialog open={!!reminderInvoice} onOpenChange={(o) => { if (!o) setReminderInvoice(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-amber-600" /> Send purring
            </DialogTitle>
            <DialogDescription>
              Faktura {reminderInvoice?.invoice_number} – {reminderInvoice?.tenant_name}
            </DialogDescription>
          </DialogHeader>
          {reminderInvoice && (() => {
            const daysOverdue = Math.floor((Date.now() - new Date(reminderInvoice.due_date).getTime()) / 86400000);
            const feeAllowed = daysOverdue >= 14;
            const remindersLeft = 2 - (reminderInvoice.reminder_count ?? 0);
            return (
              <div className="space-y-4 text-sm">
                <div className="rounded-lg border bg-muted/40 p-3 space-y-1">
                  <div className="flex justify-between"><span className="text-muted-foreground">Forfalt:</span><span className="font-medium">{daysOverdue} dager siden</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Purringer sendt:</span><span className="font-medium">{reminderInvoice.reminder_count ?? 0} / 2</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Gjenstår:</span><span className="font-medium">{remindersLeft} purring(er)</span></div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <Checkbox id="charge-fee" checked={chargeFee} disabled={!feeAllowed} onCheckedChange={(v) => setChargeFee(!!v)} />
                    <div className="flex-1">
                      <Label htmlFor="charge-fee" className={!feeAllowed ? "text-muted-foreground" : ""}>
                        Legg på purregebyr (38 kr)
                      </Label>
                      {!feeAllowed && (
                        <p className="text-xs text-muted-foreground mt-1 flex items-start gap-1">
                          <AlertTriangle className="h-3 w-3 mt-0.5 shrink-0" />
                          Gebyr kan først legges på 14 dager etter forfall (om {14 - daysOverdue} dager).
                        </p>
                      )}
                      {feeAllowed && (
                        <p className="text-xs text-muted-foreground mt-1">Maks 38 kr per purring, ingen mva. Maks 2 gebyrer totalt.</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Checkbox id="final-notice" checked={isFinalNotice} onCheckedChange={(v) => setIsFinalNotice(!!v)} />
                    <div className="flex-1">
                      <Label htmlFor="final-notice">Send som inkassovarsel</Label>
                      <p className="text-xs text-muted-foreground mt-1">
                        Formelt varsel med 14 dagers betalingsfrist før saken kan sendes til inkasso.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
          <DialogFooter>
            <Button variant="outline" onClick={() => setReminderInvoice(null)} disabled={reminderBusy}>Avbryt</Button>
            <Button onClick={sendReminder} disabled={reminderBusy}>
              {reminderBusy ? "Sender..." : isFinalNotice ? "Send inkassovarsel" : "Send purring"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SuperInvoicesTab;
