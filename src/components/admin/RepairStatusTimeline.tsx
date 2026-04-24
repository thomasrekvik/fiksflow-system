import { useEffect, useState } from "react";
import { CheckCircle2, Pencil, Eye, EyeOff, MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { STATUS_LABELS } from "@/lib/constants";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useCompany } from "@/hooks/use-company";

interface RepairStatusTimelineProps {
  repairId: string;
  currentStatus: number;
  currentLocation: string;
  onStatusChange: (newStatus: number, opts?: { forwardedTo?: string }) => void;
}

type StatusHistoryEntry = {
  id: string;
  status: number;
  created_at: string;
  note: string | null;
  visible_to_customer: boolean;
  forwarded_to_location: string | null;
};

const RepairStatusTimeline = ({ repairId, currentStatus, currentLocation, onStatusChange }: RepairStatusTimelineProps) => {
  const { toast } = useToast();
  const { locationNames } = useCompany();
  const [history, setHistory] = useState<StatusHistoryEntry[]>([]);
  const [newStatus, setNewStatus] = useState("");
  const [newNote, setNewNote] = useState("");
  const [newVisible, setNewVisible] = useState(false);
  const [forwardTo, setForwardTo] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNote, setEditNote] = useState("");
  const [editVisible, setEditVisible] = useState(false);

  useEffect(() => { fetchHistory(); }, [repairId, currentStatus]);

  const fetchHistory = async () => {
    const { data } = await supabase
      .from("repair_status_history")
      .select("*")
      .eq("repair_id", repairId)
      .order("created_at", { ascending: true });
    if (data) setHistory(data as StatusHistoryEntry[]);
  };

  // Tillat at alle statuser kan legges til flere ganger — brukeren skal fritt kunne oppdatere
  const availableStatuses = Object.entries(STATUS_LABELS);

  const handleAdvanceStatus = async () => {
    if (!newStatus) return;
    const statusNum = Number(newStatus);
    if (statusNum === 7 && !forwardTo) {
      toast({ title: "Velg avdeling", description: "Du må velge hvilken avdeling enheten ble sendt til.", variant: "destructive" });
      return;
    }
    // Trigger oppretter rad automatisk via log_repair_status_change.
    // Etterpå oppdaterer vi den nyopprettede raden med note + visibility + forwarded_to.
    onStatusChange(statusNum, statusNum === 7 ? { forwardedTo: forwardTo } : undefined);

    // Varsle kunden ved alle statusendringer (epost + SMS hvis aktivert)
    try {
      const [{ data: repair }, { data: settings }] = await Promise.all([
        supabase
          .from("repairs")
          .select("customer_name, customer_email, phone_number, brand_model, reference_number, language")
          .eq("id", repairId)
          .maybeSingle(),
        supabase
          .from("company_settings")
          .select("notify_by_email, notify_by_sms, name")
          .maybeSingle(),
      ]);
      const r = repair as any;
      const s = settings as any;
      const lang = r?.language === "en" ? "en" : "nb";
      const STATUS_EN: Record<number, string> = {
        1: "Received", 2: "Diagnosis", 3: "Awaiting parts", 4: "In progress",
        5: "Ready for pickup", 6: "Repair completed", 7: "Forwarded", 8: "Cancelled",
      };
      const statusLabel = lang === "en"
        ? (STATUS_EN[statusNum] || `Status ${statusNum}`)
        : (STATUS_LABELS[statusNum] || `Status ${statusNum}`);
      const trackUrl = `${window.location.origin}/spor?ref=${r?.reference_number || ""}`;
      const firstName = r?.customer_name?.split(" ")[0] || "";

      // E-post
      const email = r?.customer_email?.trim();
      if (email && s?.notify_by_email !== false) {
        await supabase.functions.invoke("send-transactional-email", {
          body: {
            templateName: "repair-status-update",
            recipientEmail: email,
            idempotencyKey: `repair-status-${repairId}-${statusNum}-${Date.now()}`,
            templateData: {
              customerName: firstName,
              referenceNumber: r?.reference_number,
              deviceLabel: r?.brand_model,
              statusLabel,
              note: newNote.trim() || undefined,
              trackUrl,
              language: lang,
              siteName: s?.name || undefined,
            },
          },
        });
      }

      // SMS
      const phone = r?.phone_number?.trim();
      if (phone && s?.notify_by_sms === true) {
        const companyName = s?.name || "";
        const greetingName = firstName ? ` ${firstName}` : "";
        const note = newNote.trim();
        const signature = companyName ? `\n\nVennlig hilsen\n${companyName}` : "";
        const signatureEn = companyName ? `\n\nBest regards,\n${companyName}` : "";
        const smsBody = lang === "en"
          ? `Hi${greetingName},\n\nYour repair #${r?.reference_number} (${r?.brand_model}) has a new status:\n${statusLabel}.${note ? `\n\n"${note}"` : ""}\n\nTrack your repair here:\n${trackUrl}${signatureEn}`
          : `Hei${greetingName}!\n\nDin reparasjon #${r?.reference_number} (${r?.brand_model}) har fått ny status:\n${statusLabel}.${note ? `\n\n"${note}"` : ""}\n\nFølg reparasjonen her:\n${trackUrl}${signature}`;
        await supabase.functions.invoke("send-sms", {
          body: {
            to: phone,
            message: smsBody,
            repairId,
            triggeredByStatus: statusNum,
          },
        });
      }
    } catch (err) {
      console.warn("Varsling feilet (status oppdatert likevel)", err);
    }

    // Vent et øyeblikk på trigger og oppdater siste rad
    setTimeout(async () => {
      const { data } = await supabase
        .from("repair_status_history")
        .select("id")
        .eq("repair_id", repairId)
        .eq("status", statusNum)
        .order("created_at", { ascending: false })
        .limit(1);
      const lastId = data?.[0]?.id;
      if (lastId) {
        await supabase.from("repair_status_history").update({
          note: newNote.trim() || null,
          visible_to_customer: newVisible,
          forwarded_to_location: statusNum === 7 ? forwardTo || null : null,
        }).eq("id", lastId);
        fetchHistory();
      }
    }, 400);

    setNewStatus("");
    setNewNote("");
    setNewVisible(false);
    setForwardTo("");
  };

  const startEdit = (entry: StatusHistoryEntry) => {
    setEditingId(entry.id);
    setEditNote(entry.note || "");
    setEditVisible(entry.visible_to_customer);
  };

  const saveEdit = async () => {
    if (!editingId) return;
    const { error } = await supabase
      .from("repair_status_history")
      .update({ note: editNote.trim() || null, visible_to_customer: editVisible })
      .eq("id", editingId);
    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Notat oppdatert" });
    setEditingId(null);
    fetchHistory();
  };

  const otherLocations = locationNames.filter(n => n !== currentLocation);

  return (
    <div className="space-y-3">
      <Label className="font-semibold">Statushistorikk</Label>

      {history.length > 0 && (
        <div className="space-y-0">
          {history.map((entry, idx) => {
            const isLast = idx === history.length - 1;
            const isCurrent = isLast;
            const isEditing = editingId === entry.id;

            return (
              <div key={entry.id} className="flex items-start gap-3 relative">
                {!isLast && (
                  <div className="absolute left-[11px] top-6 bottom-0 w-0.5 bg-border" />
                )}

                <div className="shrink-0 mt-0.5">
                  {isCurrent ? (
                    <div className="relative flex h-6 w-6 items-center justify-center">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-40" />
                      <span className="relative inline-flex h-3 w-3 rounded-full bg-green-500" />
                    </div>
                  ) : (
                    <CheckCircle2 className="h-6 w-6 text-green-500" />
                  )}
                </div>

                <div className="pb-4 min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-sm font-medium ${isCurrent ? "text-foreground" : "text-muted-foreground"}`}>
                      {STATUS_LABELS[entry.status] || `Status ${entry.status}`}
                    </p>
                    {!isEditing && (
                      <Button size="icon" variant="ghost" className="h-6 w-6 shrink-0" onClick={() => startEdit(entry)}>
                        <Pencil className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {new Date(entry.created_at).toLocaleString("nb-NO", {
                      day: "numeric", month: "short", year: "numeric",
                      hour: "2-digit", minute: "2-digit",
                    })}
                  </p>

                  {entry.forwarded_to_location && (
                    <div className="mt-2 bg-warning/10 border border-warning/30 rounded-lg p-3 flex gap-2">
                      <MapPin className="h-4 w-4 text-warning shrink-0 mt-0.5" />
                      <div className="space-y-1 min-w-0">
                        <p className="text-xs font-medium">
                          Enheten er sendt til et annet verksted for videre feilsøking eller spesialisert reparasjon.
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Fra: {currentLocation} → Til: {entry.forwarded_to_location}
                        </p>
                      </div>
                    </div>
                  )}

                  {!isEditing && entry.note && (
                    <div className="mt-1 p-2 rounded bg-muted/50 text-xs flex items-start gap-1.5">
                      {entry.visible_to_customer ? (
                        <Eye className="h-3 w-3 mt-0.5 shrink-0 text-success" />
                      ) : (
                        <EyeOff className="h-3 w-3 mt-0.5 shrink-0 text-muted-foreground" />
                      )}
                      <span>{entry.note}</span>
                    </div>
                  )}

                  {isEditing && (
                    <div className="mt-2 space-y-2 p-2 rounded border bg-card">
                      <Textarea
                        value={editNote}
                        onChange={e => setEditNote(e.target.value)}
                        placeholder="Kort notat..."
                        rows={2}
                        className="text-xs"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Switch checked={editVisible} onCheckedChange={setEditVisible} />
                          <span className="text-xs">Vis til kunde</span>
                        </div>
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>Avbryt</Button>
                          <Button size="sm" onClick={saveEdit}>Lagre</Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add new status */}
      <div className="border rounded-lg p-3 space-y-2 bg-muted/30">
        <Label className="text-xs font-semibold">Oppdater status</Label>
        <Select value={newStatus} onValueChange={setNewStatus}>
          <SelectTrigger>
            <SelectValue placeholder="Velg ny status..." />
          </SelectTrigger>
          <SelectContent>
            {availableStatuses.map(([key, label]) => (
              <SelectItem key={key} value={key}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {newStatus === "7" && (
          <div className="space-y-1">
            <Label className="text-xs">Sendt til avdeling</Label>
            <Select value={forwardTo} onValueChange={setForwardTo}>
              <SelectTrigger>
                <SelectValue placeholder="Velg målavdeling..." />
              </SelectTrigger>
              <SelectContent>
                {otherLocations.map(loc => (
                  <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {newStatus && (
          <>
            <Input
              value={newNote}
              onChange={e => setNewNote(e.target.value)}
              placeholder="Kort notat (valgfritt)..."
              className="text-sm"
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Switch checked={newVisible} onCheckedChange={setNewVisible} />
                <span className="text-xs">Vis til kunde</span>
              </div>
              <Button onClick={handleAdvanceStatus} size="sm">Oppdater</Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default RepairStatusTimeline;
