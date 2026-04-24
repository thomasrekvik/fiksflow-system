import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Inbox, Mail, Phone, Building2, MessageSquare, CheckCircle2, XCircle, Clock, Sparkles, Copy, Loader2, Trash2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type Signup = {
  id: string;
  company_name: string;
  contact_name: string;
  email: string;
  phone: string | null;
  org_number: string | null;
  num_locations: number;
  message: string | null;
  status: "new" | "contacted" | "converted" | "rejected";
  internal_note: string | null;
  created_at: string;
  contacted_at: string | null;
};

const STATUS_CONFIG: Record<Signup["status"], { label: string; color: string; icon: any }> = {
  new: { label: "Ny", color: "bg-primary text-primary-foreground", icon: Inbox },
  contacted: { label: "Kontaktet", color: "bg-accent text-accent-foreground", icon: Clock },
  converted: { label: "Konvertert", color: "bg-[hsl(var(--accent-lime))] text-[hsl(var(--accent-lime-foreground))]", icon: CheckCircle2 },
  rejected: { label: "Avvist", color: "bg-muted text-muted-foreground", icon: XCircle },
};

const SuperSignupsTab = () => {
  const { toast } = useToast();
  const [signups, setSignups] = useState<Signup[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Signup | null>(null);
  const [note, setNote] = useState("");
  const [approving, setApproving] = useState(false);
  const [approveResult, setApproveResult] = useState<{ tempPassword: string; emailSent: boolean } | null>(null);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from("signups" as any).select("*").order("created_at", { ascending: false });
    setSignups((data as any) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id: string, status: Signup["status"]) => {
    const update: any = { status };
    if (status === "contacted") update.contacted_at = new Date().toISOString();
    const { error } = await supabase.from("signups" as any).update(update).eq("id", id);
    if (error) { toast({ title: "Feil", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Oppdatert", description: `Status satt til ${STATUS_CONFIG[status].label}` });
    load();
    setSelected(null);
  };

  const approveAndCreate = async () => {
    if (!selected) return;
    setApproving(true);
    setApproveResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("approve-signup", {
        body: { signup_id: selected.id, plan: "business", billing_mode: "consolidated" },
      });
      if (error || (data as any)?.error) {
        toast({ title: "Kunne ikke godkjenne", description: error?.message || (data as any)?.error, variant: "destructive" });
        return;
      }
      setApproveResult({
        tempPassword: (data as any).temp_password,
        emailSent: !!(data as any).email_sent,
      });
      toast({
        title: "System opprettet!",
        description: (data as any).email_sent
          ? "Velkomst-epost sendt til kunden."
          : "Systemet er klart, men eposten feilet — del passordet manuelt.",
      });
      load();
    } finally {
      setApproving(false);
    }
  };

  const copyPassword = () => {
    if (!approveResult) return;
    navigator.clipboard.writeText(approveResult.tempPassword);
    toast({ title: "Passord kopiert" });
  };

  const saveNote = async () => {
    if (!selected) return;
    const { error } = await supabase.from("signups" as any).update({ internal_note: note }).eq("id", selected.id);
    if (error) { toast({ title: "Feil", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Notat lagret" });
    load();
  };

  const openDetails = (s: Signup) => {
    setSelected(s);
    setNote(s.internal_note || "");
    setApproveResult(null);
  };

  const deleteSignup = async (id: string, name: string) => {
    const { error } = await supabase.from("signups" as any).delete().eq("id", id);
    if (error) { toast({ title: "Feil", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Bestilling slettet", description: name });
    setSelected(null);
    load();
  };

  if (loading) {
    return <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-lg" />)}</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Bestillinger</h1>
        <p className="text-sm text-muted-foreground mt-1">Innkommende bestillinger fra /bestill-siden</p>
      </div>

      {signups.length === 0 ? (
        <Card className="p-12 text-center">
          <Inbox className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
          <p className="text-muted-foreground">Ingen bestillinger ennå.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {signups.map(s => {
            const cfg = STATUS_CONFIG[s.status];
            const Icon = cfg.icon;
            return (
              <Card key={s.id} className="p-5 hover:shadow-elegant transition-shadow cursor-pointer" onClick={() => openDetails(s)}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <h3 className="font-semibold truncate">{s.company_name}</h3>
                      <Badge className={cfg.color}><Icon className="h-3 w-3 mr-1" />{cfg.label}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {s.contact_name} · {s.num_locations} avd.
                    </p>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{s.email}</span>
                      {s.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{s.phone}</span>}
                    </div>
                    {s.message && (
                      <p className="text-sm mt-2 line-clamp-2 text-muted-foreground">
                        <MessageSquare className="h-3 w-3 inline mr-1" />{s.message}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 whitespace-nowrap">
                    <span className="text-xs text-muted-foreground">
                      {new Date(s.created_at).toLocaleDateString("nb-NO")}
                    </span>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={(e) => e.stopPropagation()}
                          title="Slett bestilling"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Slette bestilling fra {s.company_name}?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Dette fjerner kun bestillingen — eventuell opprettet bedrift påvirkes ikke.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Avbryt</AlertDialogCancel>
                          <AlertDialogAction
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            onClick={() => deleteSignup(s.id, s.company_name)}
                          >
                            Slett
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.company_name}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Kontakt</p>
                    <p className="font-medium">{selected.contact_name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Avdelinger</p>
                    <p className="font-medium">{selected.num_locations}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">E-post</p>
                    <a href={`mailto:${selected.email}`} className="font-medium text-primary hover:underline">{selected.email}</a>
                  </div>
                  {selected.phone && (
                    <div>
                      <p className="text-xs text-muted-foreground">Telefon</p>
                      <a href={`tel:${selected.phone}`} className="font-medium text-primary hover:underline">{selected.phone}</a>
                    </div>
                  )}
                  {selected.org_number && (
                    <div className="col-span-2">
                      <p className="text-xs text-muted-foreground">Org.nr</p>
                      <p className="font-medium">{selected.org_number}</p>
                    </div>
                  )}
                </div>
                {selected.message && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Melding</p>
                    <p className="text-sm bg-muted p-3 rounded-md">{selected.message}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Internt notat</p>
                  <Textarea value={note} onChange={e => setNote(e.target.value)} rows={3} placeholder="Notat for teamet..." />
                  <Button size="sm" variant="outline" className="mt-2" onClick={saveNote}>Lagre notat</Button>
                </div>
                {approveResult && (
                  <div className="rounded-lg border border-primary/30 bg-primary/5 p-4 space-y-2">
                    <p className="text-sm font-semibold flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-primary" /> System opprettet
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {approveResult.emailSent
                        ? "Velkomst-epost med passord er sendt."
                        : "Eposten feilet — del passordet manuelt med kunden:"}
                    </p>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 text-sm bg-background px-3 py-2 rounded border font-mono">
                        {approveResult.tempPassword}
                      </code>
                      <Button size="sm" variant="outline" onClick={copyPassword}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
              <DialogFooter className="flex-wrap gap-2">
                {selected.status === "new" && (
                  <Button variant="outline" onClick={() => updateStatus(selected.id, "contacted")}>
                    <Clock className="h-4 w-4 mr-1" />Marker som kontaktet
                  </Button>
                )}
                {selected.status !== "converted" && (
                  <Button onClick={approveAndCreate} disabled={approving}>
                    {approving ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Sparkles className="h-4 w-4 mr-1" />}
                    Godkjenn & opprett system
                  </Button>
                )}
                {selected.status !== "rejected" && (
                  <Button variant="ghost" onClick={() => updateStatus(selected.id, "rejected")}>
                    <XCircle className="h-4 w-4 mr-1" />Avvis
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SuperSignupsTab;