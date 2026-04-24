import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, CheckCircle2, MapPin, AlertTriangle, Clock, Shield, FileText } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { STATUS_LABELS } from "@/lib/constants";
import { useToast } from "@/hooks/use-toast";
import { useCompany } from "@/hooks/use-company";
import { formatDate, formatRefNumber } from "@/lib/formatHelpers";

type Repair = {
  id: string;
  reference_number: string;
  customer_name: string;
  device_type: string;
  brand_model: string;
  location: string;
  status: number;
  technician_notes: string | null;
  forwarded: boolean;
  forwarded_from: string | null;
  forwarded_to: string | null;
  updated_at: string;
};

type StatusHistoryEntry = {
  id: string;
  status: number;
  created_at: string;
  note: string | null;
  visible_to_customer: boolean;
  forwarded_to_location: string | null;
};

const TrackRepair = () => {
  const { toast } = useToast();
  const { company } = useCompany();
  const [refNumber, setRefNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [repair, setRepair] = useState<Repair | null>(null);
  const [statusHistory, setStatusHistory] = useState<StatusHistoryEntry[]>([]);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refNumber || !phone) {
      toast({ title: "Feil", description: "Vennligst fyll ut begge felt.", variant: "destructive" });
      return;
    }

    setLoading(true);
    setSearched(true);
    try {
      const { data, error } = await supabase
        .from("repairs")
        .select("id, reference_number, customer_name, device_type, brand_model, location, status, technician_notes, forwarded, forwarded_from, forwarded_to, updated_at")
        .eq("reference_number", refNumber)
        .eq("phone_number", phone)
        .single();

      if (error || !data) {
        setRepair(null);
        setStatusHistory([]);
      } else {
        setRepair(data as Repair);
        // Fetch status history
        const { data: history } = await supabase
          .from("repair_status_history")
          .select("*")
          .eq("repair_id", data.id)
          .order("created_at", { ascending: true });
        setStatusHistory((history as StatusHistoryEntry[]) || []);
      }
    } catch {
      setRepair(null);
      setStatusHistory([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-background px-4 py-8 overflow-hidden">
      <div className="app-mesh" />
      <div className="app-grid" />
      <div className="relative z-10 max-w-md mx-auto space-y-6">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Tilbake
        </Link>

        <div className="glass-card rounded-2xl shadow-elegant p-6 md:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight">Spor din <span className="text-gradient-primary">reparasjon</span></h1>
            <p className="text-sm text-muted-foreground mt-1">Skriv inn referansenummer og telefonnummer.</p>
          </div>
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ref">Referansenummer</Label>
                <Input id="ref" value={refNumber} onChange={e => setRefNumber(e.target.value)} placeholder="12345" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Telefonnummer</Label>
                <Input id="phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="412 34 567" />
              </div>
              <Button type="submit" variant="glow" className="w-full h-12" disabled={loading}>
                {loading ? "Søker..." : "Søk"}
              </Button>
            </form>
        </div>

        {searched && !repair && !loading && (
          <div className="glass-card rounded-2xl py-8 text-center px-6">
              <p className="text-muted-foreground">
                Ingen reparasjon funnet. Sjekk referansenummer og telefonnummer.
              </p>
          </div>
        )}

        {repair && (
          <div className="glass-card rounded-2xl shadow-elegant p-6 space-y-6">
              {/* Reference number with prefix */}
              <div className="text-center">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Referansenummer</p>
                <p className="font-mono font-bold text-lg">{formatRefNumber(repair.reference_number, company)}</p>
              </div>

              {/* Location */}
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                <span className="font-medium">Levert hos: {repair.location}</span>
              </div>

              {/* Device info */}
              <div className="text-sm text-muted-foreground">
                {repair.brand_model} ({repair.device_type})
              </div>

              {/* Status Timeline from history */}
              <div className="space-y-0">
                {statusHistory.map((entry, idx) => {
                  const isLast = idx === statusHistory.length - 1;

                  return (
                    <div key={entry.id} className="flex items-start gap-3 relative">
                      {!isLast && (
                        <div className="absolute left-[11px] top-6 bottom-0 w-0.5 bg-border" />
                      )}
                      <div className="shrink-0 mt-0.5">
                        {isLast ? (
                          <div className="relative flex h-6 w-6 items-center justify-center">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[hsl(var(--accent-lime))] opacity-50" />
                            <span className="relative inline-flex h-3 w-3 rounded-full bg-[hsl(var(--accent-lime))]" />
                          </div>
                        ) : (
                          <CheckCircle2 className="h-6 w-6 text-[hsl(var(--accent-lime))]" />
                        )}
                      </div>
                      <div className="pb-4 min-w-0 flex-1">
                        <p className={`text-sm font-medium ${isLast ? "text-foreground" : "text-muted-foreground"}`}>
                          {STATUS_LABELS[entry.status] || `Status ${entry.status}`}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(entry.created_at, company, { withTime: true })}
                        </p>
                        {entry.forwarded_to_location && (
                          <div className="mt-2 bg-warning/10 border border-warning/30 rounded-lg p-3 flex gap-2">
                            <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" />
                            <div className="space-y-1 min-w-0">
                              <p className="text-xs font-medium">
                                Enheten din er sendt til et annet verksted for videre feilsøking eller spesialisert reparasjon.
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Fra: {repair.location} → Til: {entry.forwarded_to_location}
                              </p>
                            </div>
                          </div>
                        )}
                        {entry.visible_to_customer && entry.note && (
                          <div className="mt-1 p-2 rounded bg-muted/50 text-xs">
                            {entry.note}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Technician notes (NOT internal_notes) */}
              {repair.technician_notes && (
                <div className="border-t pt-4 space-y-1">
                  <p className="text-sm font-medium">Notater fra tekniker</p>
                  <p className="text-sm text-muted-foreground">{repair.technician_notes}</p>
                </div>
              )}

              {/* Warranty info — shown when repair is completed/ready */}
              {company?.default_warranty_days && (repair.status === 5 || repair.status === 6) && (
                <div className="border-t pt-4 flex items-start gap-2">
                  <Shield className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Garanti</p>
                    <p className="text-xs text-muted-foreground">
                      {company.default_warranty_days} dager fra fullført reparasjon.
                    </p>
                  </div>
                </div>
              )}

              {/* Repair terms */}
              {company?.repair_terms && (
                <details className="border-t pt-4">
                  <summary className="cursor-pointer text-sm font-medium flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Vilkår for reparasjon
                  </summary>
                  <p className="text-xs text-muted-foreground mt-2 whitespace-pre-line">{company.repair_terms}</p>
                </details>
              )}

              {/* Last updated */}
              <div className="flex items-center gap-2 text-xs text-muted-foreground border-t pt-4">
                <Clock className="h-3.5 w-3.5" />
                Sist oppdatert: {formatDate(repair.updated_at, company, { withTime: true })}
              </div>
          </div>
        )}

        {/* Privacy policy footer */}
        {company?.privacy_policy_url && (
          <p className="text-center text-xs text-muted-foreground">
            <a href={company.privacy_policy_url} target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">
              Personvernpolicy
            </a>
          </p>
        )}
      </div>
    </div>
  );
};

export default TrackRepair;
