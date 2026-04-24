import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Frown, Search, Trash2, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCompany } from "@/hooks/use-company";
import { getCurrencySymbol } from "@/lib/formatHelpers";
import { downloadCSV } from "@/lib/exportCSV";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Props { selectedLocation: string }

type LostCustomer = {
  id: string;
  product_name: string;
  list_price: number;
  reason: string;
  location: string | null;
  registered_by_email: string | null;
  created_at: string;
};

const LostCustomersTab = ({ selectedLocation }: Props) => {
  const { toast } = useToast();
  const { company } = useCompany();
  const cur = getCurrencySymbol(company);
  const [items, setItems] = useState<LostCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => { fetchItems(); }, [selectedLocation]);

  const fetchItems = async () => {
    setLoading(true);
    let q = supabase.from("lost_customers").select("*").order("created_at", { ascending: false });
    if (selectedLocation !== "all") q = q.eq("location", selectedLocation);
    const { data } = await q;
    if (data) setItems(data as LostCustomer[]);
    setLoading(false);
  };

  const deleteItem = async (id: string) => {
    const { error } = await supabase.from("lost_customers").delete().eq("id", id);
    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Slettet" });
    fetchItems();
  };

  const filtered = items.filter(i =>
    i.product_name.toLowerCase().includes(search.toLowerCase()) ||
    i.reason.toLowerCase().includes(search.toLowerCase())
  );

  // Group by product+reason for stats
  const stats = filtered.reduce((acc, item) => {
    const key = `${item.product_name}__${item.reason}`;
    if (!acc[key]) {
      acc[key] = { product: item.product_name, reason: item.reason, count: 0, listPrice: item.list_price };
    }
    acc[key].count++;
    return acc;
  }, {} as Record<string, { product: string; reason: string; count: number; listPrice: number }>);
  const statsArr = Object.values(stats).sort((a, b) => b.count - a.count);

  // Group by product only — viser hvilke produkter vi taper mest kunder på (prisjustering!)
  const productStats = filtered.reduce((acc, item) => {
    const key = item.product_name;
    if (!acc[key]) {
      acc[key] = { product: item.product_name, count: 0, listPrice: item.list_price, reasons: {} as Record<string, number> };
    }
    acc[key].count++;
    acc[key].reasons[item.reason] = (acc[key].reasons[item.reason] || 0) + 1;
    return acc;
  }, {} as Record<string, { product: string; count: number; listPrice: number; reasons: Record<string, number> }>);
  const productStatsArr = Object.values(productStats).sort((a, b) => b.count - a.count);

  const exportCSV = () => {
    const headers = ["Produkt", "Grunn", "Listepris", "Avdeling", "Registrert av", "Dato"];
    const rows = filtered.map(i => [
      i.product_name, i.reason, i.list_price.toString(),
      i.location || "", i.registered_by_email || "",
      new Date(i.created_at).toLocaleString("nb-NO"),
    ]);
    downloadCSV(`mistet_kunder_${new Date().toISOString().split("T")[0]}.csv`, headers, rows);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-10" placeholder="Søk produkt eller grunn..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Button variant="outline" size="sm" onClick={exportCSV} className="gap-2">
          <Download className="h-4 w-4" /> Eksporter
        </Button>
      </div>

      {/* Stats summary */}
      {statsArr.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
            <Frown className="h-4 w-4 text-warning" /> Mest tapte kombinasjoner
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {statsArr.slice(0, 6).map((s, idx) => (
              <Card key={idx} className="border-warning/20">
                <CardContent className="py-3 px-4 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{s.product}</p>
                    <p className="text-xs text-muted-foreground truncate">{s.reason}</p>
                  </div>
                  <Badge variant="secondary" className="shrink-0">{s.count}×</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Per-produkt-statistikk (for prisjustering) */}
      {productStatsArr.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
            <Frown className="h-4 w-4 text-destructive" /> Mest tapte produkter (vurder prisjustering)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {productStatsArr.slice(0, 8).map((p, idx) => {
              const topReasons = Object.entries(p.reasons)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3)
                .map(([r, c]) => `${r} (${c})`)
                .join(", ");
              return (
                <Card key={idx} className="border-destructive/20">
                  <CardContent className="py-3 px-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold truncate">{p.product}</p>
                        <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                          Listepris: {cur} {p.listPrice.toFixed(0)}
                        </p>
                        <p className="text-[10px] text-muted-foreground mt-1 truncate" title={topReasons}>
                          {topReasons}
                        </p>
                      </div>
                      <Badge variant="destructive" className="shrink-0">{p.count}× tapt</Badge>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {loading && <p className="text-center text-muted-foreground py-8">Laster...</p>}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-12 space-y-2">
          <Frown className="h-12 w-12 text-muted-foreground mx-auto" />
          <p className="text-muted-foreground">Ingen registrerte mistede kunder enda.</p>
          <p className="text-xs text-muted-foreground">Bruk det sure-fjes-ikonet i kassen for å registrere.</p>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold mt-4">Alle registreringer</h3>
          {filtered.map(item => (
            <Card key={item.id}>
              <CardContent className="py-3 px-4 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium truncate">{item.product_name}</span>
                    <Badge variant="outline" className="text-[10px]">{cur} {item.list_price.toFixed(0)}</Badge>
                  </div>
                  <p className="text-xs text-warning mt-0.5">{item.reason}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {item.location && `${item.location} · `}
                    {new Date(item.created_at).toLocaleString("nb-NO")}
                    {item.registered_by_email && ` · ${item.registered_by_email}`}
                  </p>
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="icon" variant="ghost" className="text-destructive shrink-0 h-8 w-8">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Slett oppføring?</AlertDialogTitle>
                      <AlertDialogDescription>Kan ikke angres.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Avbryt</AlertDialogCancel>
                      <AlertDialogAction onClick={() => deleteItem(item.id)}>Slett</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default LostCustomersTab;
