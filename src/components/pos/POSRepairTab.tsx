import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ShoppingCart, RefreshCw } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import RepairImageUploader from "@/components/admin/RepairImageUploader";
import { STATUS_LABELS } from "@/lib/constants";
import { useCompany } from "@/hooks/use-company";
import { formatRefNumber, getCurrencySymbol } from "@/lib/formatHelpers";

type Repair = {
  id: string;
  reference_number: string;
  customer_name: string;
  phone_number: string;
  brand_model: string;
  problem_description: string;
  estimated_price: string | null;
  status: number;
  imei: string | null;
  imei_unreadable: boolean;
  device_marks: string | null;
};

interface Props {
  onAddToCart: (name: string, price: number, repairId: string) => void;
  selectedLocation: string;
  searchQuery?: string;
}

const STATUS_COLOR: Record<number, string> = {
  1: "bg-muted text-muted-foreground border-border",
  2: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 border-yellow-500/30",
  3: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
  4: "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30",
  5: "bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30",
};

const POSRepairTab = ({ onAddToCart, selectedLocation, searchQuery = "" }: Props) => {
  const { company } = useCompany();
  const { toast } = useToast();
  const cur = getCurrencySymbol(company);
  const [repairs, setRepairs] = useState<Repair[]>([]);
  const [loading, setLoading] = useState(false);
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
  const [imeiPromptRepair, setImeiPromptRepair] = useState<Repair | null>(null);
  const [promptImei, setPromptImei] = useState("");
  const [promptUnreadable, setPromptUnreadable] = useState(false);
  const [promptMarks, setPromptMarks] = useState("");
  const [savingImei, setSavingImei] = useState(false);

  const fetchRepairs = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("repairs")
      .select("id, reference_number, customer_name, phone_number, brand_model, problem_description, estimated_price, status, imei, imei_unreadable, device_marks")
      .neq("status", 6)
      .eq("location", selectedLocation as any)
      .order("status", { ascending: false })
      .order("updated_at", { ascending: false });
    setRepairs(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchRepairs();
    setAddedIds(new Set());
  }, [selectedLocation]);

  const addToCart = (r: Repair) => {
    const price = r.estimated_price ? parseFloat(r.estimated_price) : 0;
    onAddToCart(`Reparasjon ${formatRefNumber(r.reference_number, company)} — ${r.brand_model}`, price, r.id);
    setAddedIds(prev => new Set(prev).add(r.id));
  };

  const handleAdd = (r: Repair) => {
    // Hvis IMEI mangler (uavhengig av imei_unreadable-flag), be bruker fylle inn nå
    if (!r.imei || r.imei.trim() === "") {
      setImeiPromptRepair(r);
      setPromptImei("");
      setPromptUnreadable(!!r.imei_unreadable);
      setPromptMarks(r.device_marks || "");
      return;
    }
    addToCart(r);
  };

  const confirmImeiAndAdd = async () => {
    if (!imeiPromptRepair) return;
    if (!promptUnreadable && !promptImei.trim()) {
      toast({ title: "Mangler IMEI", description: "Fyll inn IMEI eller huk av 'Kan fortsatt ikke leses'.", variant: "destructive" });
      return;
    }
    setSavingImei(true);
    const { error } = await supabase.from("repairs").update({
      imei: promptUnreadable ? null : promptImei.trim(),
      imei_unreadable: promptUnreadable,
      device_marks: promptUnreadable && promptMarks.trim() ? promptMarks.trim() : null,
    } as any).eq("id", imeiPromptRepair.id);
    setSavingImei(false);
    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "IMEI-info lagret" });
    addToCart(imeiPromptRepair);
    setImeiPromptRepair(null);
    fetchRepairs();
  };

  const filterBySearch = (r: Repair) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return r.reference_number.includes(q) || r.customer_name.toLowerCase().includes(q) || r.phone_number.includes(q) || r.brand_model.toLowerCase().includes(q);
  };

  const readyRepairs = repairs.filter(r => r.status === 5 && filterBySearch(r));
  const activeRepairs = repairs.filter(r => r.status === 3 && filterBySearch(r));
  const otherRepairs = repairs.filter(r => r.status !== 5 && r.status !== 3 && filterBySearch(r));

  const renderRepairCard = (r: Repair) => {
    const price = r.estimated_price ? parseFloat(r.estimated_price) : 0;
    const isAdded = addedIds.has(r.id);
    return (
      <div key={r.id} className="flex items-center gap-3 p-3 rounded-lg border bg-card">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono font-bold text-sm">{formatRefNumber(r.reference_number, company)}</span>
            <Badge variant="outline" className={`text-[10px] border ${STATUS_COLOR[r.status] || ""}`}>
              {STATUS_LABELS[r.status]}
            </Badge>
          </div>
          <p className="text-sm font-medium truncate">{r.customer_name}</p>
          <p className="text-xs text-muted-foreground truncate">{r.brand_model} — {r.problem_description}</p>
          <p className="text-xs text-muted-foreground">{r.phone_number}</p>
        </div>
        <div className="text-right shrink-0 flex flex-col items-end gap-1">
          {price > 0 && <p className="text-sm font-bold text-primary">{cur} {price.toFixed(0)},-</p>}
          <Button
            size="sm"
            variant={isAdded ? "secondary" : "outline"}
            onClick={() => handleAdd(r)}
            disabled={price <= 0 || isAdded}
            className="text-xs"
          >
            <ShoppingCart className="h-3 w-3 mr-1" />
            {isAdded ? "Lagt til" : "Til kasse"}
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full p-3 md:p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-sm font-bold">Aktive reparasjoner</h2>
          <p className="text-xs text-muted-foreground">{repairs.length} reparasjon{repairs.length !== 1 ? "er" : ""}</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchRepairs} disabled={loading}>
          <RefreshCw className={`h-3 w-3 mr-1 ${loading ? "animate-spin" : ""}`} />
          Oppdater
        </Button>
      </div>

      <ScrollArea className="flex-1">
        {repairs.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p className="text-sm">Ingen pågående eller klare reparasjoner</p>
            <p className="text-xs mt-1">for {selectedLocation}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {readyRepairs.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-green-600 dark:text-green-400 uppercase tracking-wider mb-2">
                  Klar til henting ({readyRepairs.length})
                </p>
                <div className="space-y-2">
                  {readyRepairs.map(renderRepairCard)}
                </div>
              </div>
            )}
            {activeRepairs.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-2">
                  Pågår ({activeRepairs.length})
                </p>
                <div className="space-y-2">
                  {activeRepairs.map(renderRepairCard)}
                </div>
              </div>
            )}
            {otherRepairs.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Andre ({otherRepairs.length})
                </p>
                <div className="space-y-2">
                  {otherRepairs.map(renderRepairCard)}
                </div>
              </div>
            )}
          </div>
        )}
      </ScrollArea>

      {/* IMEI prompt — kommer opp ved 'Til kasse' når IMEI mangler */}
      <Dialog open={!!imeiPromptRepair} onOpenChange={(open) => { if (!open) setImeiPromptRepair(null); }}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Fyll inn IMEI før kassen</DialogTitle>
            <DialogDescription>
              Reparasjon {imeiPromptRepair && formatRefNumber(imeiPromptRepair.reference_number, company)} mangler IMEI. Les *#06# på telefonen og skriv inn nummeret.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>IMEI / serienummer</Label>
              <Input
                value={promptImei}
                onChange={e => setPromptImei(e.target.value)}
                disabled={promptUnreadable}
                placeholder="15 sifre"
                className="font-mono"
                autoFocus
              />
            </div>
            <label className="flex items-start gap-2 text-sm cursor-pointer p-2 rounded-md border bg-muted/40">
              <input
                type="checkbox"
                checked={promptUnreadable}
                onChange={e => { setPromptUnreadable(e.target.checked); if (e.target.checked) setPromptImei(""); }}
                className="h-4 w-4 mt-0.5"
              />
              <span>
                <span className="font-medium">Kan fortsatt ikke leses</span>
                <span className="block text-xs text-muted-foreground">Telefonen lar seg ikke starte / IMEI er fysisk uleselig.</span>
              </span>
            </label>
            {promptUnreadable && (
              <>
                <div className="space-y-2">
                  <Label>Kjennetegn på telefonen <span className="text-xs text-muted-foreground">(valgfritt)</span></Label>
                  <Textarea
                    value={promptMarks}
                    onChange={e => setPromptMarks(e.target.value)}
                    placeholder="F.eks. fallmerke nederst venstre, ripe i hjørnet, klistremerke bak..."
                    rows={3}
                  />
                </div>
                {imeiPromptRepair && (
                  <RepairImageUploader
                    repairId={imeiPromptRepair.id}
                    isInternal
                    label="Bilder av enheten (valgfritt)"
                  />
                )}
              </>
            )}
            <Button onClick={confirmImeiAndAdd} disabled={savingImei} className="w-full h-11">
              <ShoppingCart className="h-4 w-4 mr-2" />
              {savingImei ? "Lagrer..." : "Lagre og send til kasse"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default POSRepairTab;
