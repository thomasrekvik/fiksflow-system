import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useCompany } from "@/hooks/use-company";
import { useToast } from "@/hooks/use-toast";
import { Save, Info } from "lucide-react";

const DAY_NAMES = ["Søndag", "Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag"];

type StoreHour = {
  id: string;
  location: string;
  day_of_week: number;
  open_time: string | null;
  close_time: string | null;
  is_closed: boolean;
};

const StoreHoursTab = () => {
  const { toast } = useToast();
  const { locationNames, company, refresh: refreshCompany } = useCompany();
  const [selectedLocation, setSelectedLocation] = useState<string>(locationNames[0] || "");
  const [hours, setHours] = useState<StoreHour[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [bufferMinutes, setBufferMinutes] = useState<number>(30);

  useEffect(() => {
    if (company?.booking_buffer_minutes != null) {
      setBufferMinutes(company.booking_buffer_minutes);
    }
  }, [company]);

  useEffect(() => {
    if (!selectedLocation && locationNames[0]) setSelectedLocation(locationNames[0]);
  }, [locationNames, selectedLocation]);

  useEffect(() => {
    if (!selectedLocation) return;
    fetchHours();
  }, [selectedLocation]);

  const fetchHours = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("store_hours")
      .select("*")
      .eq("location", selectedLocation)
      .order("day_of_week");
    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
      setLoading(false);
      return;
    }
    let rows = (data || []) as StoreHour[];
    // Auto-seed: opprett rad for alle 7 dager hvis noen mangler
    const existingDays = new Set(rows.map(r => r.day_of_week));
    const missing = [0, 1, 2, 3, 4, 5, 6].filter(d => !existingDays.has(d));
    if (missing.length > 0) {
      const seedRows = missing.map(d => ({
        location: selectedLocation,
        day_of_week: d,
        // Sønd. (0) stengt som standard, ellers 10–18
        open_time: d === 0 ? null : "10:00",
        close_time: d === 0 ? null : "18:00",
        is_closed: d === 0,
      }));
      const { data: inserted, error: insErr } = await supabase
        .from("store_hours")
        .insert(seedRows)
        .select();
      if (insErr) {
        toast({ title: "Kunne ikke opprette dager", description: insErr.message, variant: "destructive" });
      } else if (inserted) {
        rows = [...rows, ...(inserted as StoreHour[])];
      }
    }
    rows.sort((a, b) => a.day_of_week - b.day_of_week);
    setHours(rows);
    setLoading(false);
  };

  const updateHour = (dayOfWeek: number, field: string, value: any) => {
    setHours(prev =>
      prev.map(h =>
        h.day_of_week === dayOfWeek ? { ...h, [field]: value } : h
      )
    );
  };

  const handleSave = async () => {
    setSaving(true);
    // Bruk upsert så manglende rader opprettes; oppdater i parallell
    const updates = hours.map(h =>
      supabase
        .from("store_hours")
        .update({
          open_time: h.is_closed ? null : h.open_time,
          close_time: h.is_closed ? null : h.close_time,
          is_closed: h.is_closed,
        })
        .eq("id", h.id)
    );
    const results = await Promise.all(updates);
    const firstErr = results.find(r => r.error);
    if (firstErr?.error) {
      toast({ title: "Feil", description: firstErr.error.message, variant: "destructive" });
      setSaving(false);
      return;
    }
    if (company?.id) {
      const { error: bufErr } = await supabase
        .from("company_settings")
        .update({ booking_buffer_minutes: bufferMinutes } as any)
        .eq("id", company.id);
      if (bufErr) {
        toast({ title: "Feil", description: bufErr.message, variant: "destructive" });
        setSaving(false);
        return;
      }
      refreshCompany();
    }
    toast({ title: "Lagret", description: "Åpningstidene er oppdatert." });
    setSaving(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Select value={selectedLocation} onValueChange={setSelectedLocation}>
          <SelectTrigger className="w-[240px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {locationNames.map(loc => (
              <SelectItem key={loc} value={loc}>{loc}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          <Save className="h-4 w-4" />
          {saving ? "Lagrer..." : "Lagre"}
        </Button>
      </div>

      {loading ? (
        <p className="text-muted-foreground text-center py-8">Laster...</p>
      ) : (
        <div className="space-y-2">
          <div className="flex items-start gap-2 p-2 rounded-md bg-muted/50 text-xs text-muted-foreground">
            <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            <span>Slå av en dag med bryteren for stengt. Husk å trykke Lagre.</span>
          </div>
          <Card>
            <CardContent className="py-3 flex items-center gap-4 flex-wrap">
              <div className="flex-1 min-w-[200px]">
                <Label className="text-sm font-medium">Booking-buffer</Label>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Minutter før stengetid hvor siste booking kan tas. F.eks. 30 = ingen bookinger siste halvtime.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min={0}
                  max={240}
                  value={bufferMinutes}
                  onChange={e => setBufferMinutes(Number(e.target.value) || 0)}
                  className="w-24"
                />
                <span className="text-sm text-muted-foreground">min</span>
              </div>
            </CardContent>
          </Card>
          {[1, 2, 3, 4, 5, 6, 0].map(day => {
            const hour = hours.find(h => h.day_of_week === day);
            if (!hour) return null;
            return (
              <Card key={day}>
                <CardContent className="py-3 flex items-center gap-4">
                  <span className="font-medium w-24 text-sm">{DAY_NAMES[day]}</span>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={!hour.is_closed}
                      onCheckedChange={v => updateHour(day, "is_closed", !v)}
                    />
                    <span className="text-xs text-muted-foreground w-12">
                      {hour.is_closed ? "Stengt" : "Åpen"}
                    </span>
                  </div>
                  {!hour.is_closed && (
                    <div className="flex items-center gap-2">
                      <Input
                        type="time"
                        value={hour.open_time || ""}
                        onChange={e => updateHour(day, "open_time", e.target.value)}
                        className="w-28"
                      />
                      <span className="text-muted-foreground text-sm">–</span>
                      <Input
                        type="time"
                        value={hour.close_time || ""}
                        onChange={e => updateHour(day, "close_time", e.target.value)}
                        className="w-28"
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StoreHoursTab;
