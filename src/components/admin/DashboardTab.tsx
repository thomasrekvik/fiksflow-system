import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { supabase } from "@/integrations/supabase/client";
import { STATUS_LABELS } from "@/lib/constants";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line,
} from "recharts";
import { Clock, CalendarCheck, AlertTriangle, TrendingUp, ChevronDown, ArrowDownAZ, Building2, Frown, BarChart3 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useCompany } from "@/hooks/use-company";
import { PART_TYPES } from "@/lib/constants";
import { Wrench, Smartphone } from "lucide-react";
import OnboardingChecklist from "./OnboardingChecklist";

interface DashboardTabProps {
  selectedLocation: string;
  onNavigate?: (page: any) => void;
}

const COLORS = [
  "hsl(217, 91%, 60%)",
  "hsl(142, 71%, 45%)",
  "hsl(38, 92%, 50%)",
  "hsl(0, 84%, 60%)",
  "hsl(262, 83%, 58%)",
  "hsl(199, 89%, 48%)",
];

type LowStockItem = {
  inventory_id: string;
  name: string;
  location: string;
  quantity: number;
  min_quantity: number;
  ordered: boolean;
  otherLocations: { location: string; quantity: number }[];
};

const LowStockRow = ({ item, toggleOrdered, showLocation }: { item: LowStockItem; toggleOrdered: (item: LowStockItem) => void; showLocation?: boolean }) => (
  <div
    className={cn(
      "flex items-center gap-3 text-sm py-1.5 px-2 rounded-md",
      item.ordered && "opacity-60"
    )}
  >
    <Checkbox
      checked={item.ordered}
      onCheckedChange={() => toggleOrdered(item)}
      title="Marker som bestilt"
    />
    <div className={cn("flex-1 min-w-0", item.ordered && "line-through")}>
      {showLocation ? (
        <span className="text-muted-foreground">{item.location.replace("IFIKS ", "")}</span>
      ) : (
        <span>{item.name}</span>
      )}
      {item.ordered && (
        <Badge variant="outline" className="ml-2 text-[10px] px-1.5 py-0 border-primary text-primary">
          Bestilt
        </Badge>
      )}
    </div>
    {item.otherLocations.length > 0 && (
      <div className="flex gap-1 shrink-0 flex-wrap justify-end">
        {item.otherLocations.filter(ol => ol.quantity > item.min_quantity).map(ol => (
          <Badge key={ol.location} variant="outline" className="text-[10px] px-1.5 py-0 border-green-500/50 text-green-600 dark:text-green-400">
            {ol.location.replace("IFIKS ", "")}: {ol.quantity} stk
          </Badge>
        ))}
      </div>
    )}
    <Badge variant={item.quantity === 0 ? "destructive" : "secondary"} className="shrink-0">
      {item.quantity}/{item.min_quantity}
    </Badge>
  </div>
);

const DashboardTab = ({ selectedLocation, onNavigate }: DashboardTabProps) => {
  const { toast } = useToast();
  const { locationNames } = useCompany();
  const [repairs, setRepairs] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [lowStockItems, setLowStockItems] = useState<LowStockItem[]>([]);
  const [topParts, setTopParts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [lostStats, setLostStats] = useState<{ total: number; lostValue: number; topReasons: { reason: string; count: number }[] }>({ total: 0, lostValue: 0, topReasons: [] });
  const [lostProducts, setLostProducts] = useState<{ product: string; count: number; value: number; reasons: string[] }[]>([]);
  const [lostFilter, setLostFilter] = useState<"7" | "30" | "90">("30");
  const [lostProductSearch, setLostProductSearch] = useState("");
  const [lowStockSort, setLowStockSort] = useState<"location" | "product" | "type" | "model">(
    selectedLocation !== "all" ? "product" : "location"
  );

  // Hvis bruker bytter til en spesifikk avdeling mens "Avdeling"-sortering er aktiv, fall tilbake
  useEffect(() => {
    if (selectedLocation !== "all" && lowStockSort === "location") {
      setLowStockSort("product");
    }
  }, [selectedLocation, lowStockSort]);

  // Hjelpefunksjoner for kategorisering
  const detectPartType = (name: string): string => {
    const upper = name.toLowerCase();
    for (const t of PART_TYPES) {
      if (upper.includes(t.toLowerCase())) return t;
    }
    return "Annet";
  };
  const detectModel = (name: string): string => {
    // Strip part type fra slutten, behold resten som "modell"
    let cleaned = name;
    for (const t of PART_TYPES) {
      const re = new RegExp(`\\s*${t}\\s*$`, "i");
      cleaned = cleaned.replace(re, "").trim();
    }
    return cleaned || "Ukjent modell";
  };

  useEffect(() => {
    fetchData();
  }, [selectedLocation, lostFilter]);

  const fetchData = async () => {
    setLoading(true);

    let repairQuery = supabase.from("repairs").select("*");
    if (selectedLocation !== "all") repairQuery = repairQuery.eq("location", selectedLocation as any);
    const { data: repairData } = await repairQuery;
    setRepairs(repairData || []);

    const today = new Date().toISOString().split("T")[0];
    let bookingQuery = supabase.from("bookings").select("*").eq("status", "pending");
    if (selectedLocation !== "all") bookingQuery = bookingQuery.eq("location", selectedLocation);
    const { data: bookingData } = await bookingQuery;
    const todayBookings = (bookingData || []).filter(b => b.created_at?.startsWith(today) || (b.preferred_time && b.preferred_time.includes(today)));
    setBookings(todayBookings);

    await fetchLowStock();

    await fetchLostStats();

    const { data: partsData } = await supabase
      .from("repair_parts")
      .select("inventory_id, quantity, inventory(name)");
    
    const partCounts: Record<string, { name: string; count: number }> = {};
    (partsData || []).forEach((p: any) => {
      const name = p.inventory?.name || "Ukjent";
      if (!partCounts[p.inventory_id]) partCounts[p.inventory_id] = { name, count: 0 };
      partCounts[p.inventory_id].count += p.quantity;
    });
    const sorted = Object.values(partCounts).sort((a, b) => b.count - a.count).slice(0, 5);
    setTopParts(sorted);

    setLoading(false);
  };

  const fetchLowStock = async () => {
    const { data: invData } = await supabase
      .from("inventory")
      .select("id, name, min_quantity")
      .gt("min_quantity", 0);

    if (!invData || invData.length === 0) {
      setLowStockItems([]);
      return;
    }

    // Get ALL stock records for these items (to show other locations)
    const { data: allStockData } = await supabase
      .from("inventory_stock")
      .select("inventory_id, location, quantity, ordered")
      .in("inventory_id", invData.map(i => i.id));

    // Build a map of all stock by inventory_id
    const stockByItem = new Map<string, { location: string; quantity: number; ordered: boolean }[]>();
    (allStockData || []).forEach((s: any) => {
      if (!stockByItem.has(s.inventory_id)) stockByItem.set(s.inventory_id, []);
      stockByItem.get(s.inventory_id)!.push({ location: s.location, quantity: s.quantity, ordered: s.ordered });
    });

    const invMap = new Map(invData.map(i => [i.id, i]));
    const lowItems: LowStockItem[] = [];

    if (selectedLocation !== "all") {
      // Check items at selected location
      const locationStock = (allStockData || []).filter((s: any) => s.location === selectedLocation);
      const stockedIds = new Set(locationStock.map((s: any) => s.inventory_id));

      locationStock.forEach((s: any) => {
        const inv = invMap.get(s.inventory_id);
        if (inv && s.quantity < inv.min_quantity) {
          const otherLocations = (stockByItem.get(s.inventory_id) || [])
            .filter(os => os.location !== selectedLocation && os.quantity > 0);
          lowItems.push({
            inventory_id: s.inventory_id,
            name: inv.name,
            location: s.location,
            quantity: s.quantity,
            min_quantity: inv.min_quantity,
            ordered: s.ordered || false,
            otherLocations,
          });
        }
      });

      // Items with no stock record at this location
      invData.forEach(inv => {
        if (!stockedIds.has(inv.id)) {
          const otherLocations = (stockByItem.get(inv.id) || [])
            .filter(os => os.quantity > 0);
          lowItems.push({
            inventory_id: inv.id,
            name: inv.name,
            location: selectedLocation,
            quantity: 0,
            min_quantity: inv.min_quantity,
            ordered: false,
            otherLocations,
          });
        }
      });
    } else {
      // All locations – check every item at every location
      const ALL_LOCATIONS = locationNames;
      const stockLookup = new Map<string, Map<string, { quantity: number; ordered: boolean }>>();
      (allStockData || []).forEach((s: any) => {
        if (!stockLookup.has(s.inventory_id)) stockLookup.set(s.inventory_id, new Map());
        stockLookup.get(s.inventory_id)!.set(s.location, { quantity: s.quantity, ordered: s.ordered });
      });

      invData.forEach(inv => {
        ALL_LOCATIONS.forEach(loc => {
          const stockAtLoc = stockLookup.get(inv.id)?.get(loc);
          const qty = stockAtLoc?.quantity ?? 0;
          if (qty < inv.min_quantity) {
            const otherLocations = (stockByItem.get(inv.id) || [])
              .filter(os => os.location !== loc && os.quantity > 0);
            lowItems.push({
              inventory_id: inv.id,
              name: inv.name,
              location: loc,
              quantity: qty,
              min_quantity: inv.min_quantity,
              ordered: stockAtLoc?.ordered || false,
              otherLocations,
            });
          }
        });
      });
    }

    lowItems.sort((a, b) => a.quantity - b.quantity);
    setLowStockItems(lowItems);
  };

  const fetchLostStats = async () => {
    const days = parseInt(lostFilter);
    const since = new Date();
    since.setDate(since.getDate() - days);
    let q = supabase
      .from("lost_customers")
      .select("reason, list_price, product_name")
      .gte("created_at", since.toISOString());
    if (selectedLocation !== "all") q = q.eq("location", selectedLocation);
    const { data } = await q;
    if (!data) { setLostStats({ total: 0, lostValue: 0, topReasons: [] }); setLostProducts([]); return; }
    const reasonCounts: Record<string, number> = {};
    const productMap: Record<string, { count: number; value: number; reasons: Set<string> }> = {};
    let totalValue = 0;
    data.forEach((r: any) => {
      reasonCounts[r.reason] = (reasonCounts[r.reason] || 0) + 1;
      totalValue += Number(r.list_price) || 0;
      const key = r.product_name || "Ukjent produkt";
      if (!productMap[key]) productMap[key] = { count: 0, value: 0, reasons: new Set() };
      productMap[key].count++;
      productMap[key].value += Number(r.list_price) || 0;
      productMap[key].reasons.add(r.reason);
    });
    const topReasons = Object.entries(reasonCounts)
      .map(([reason, count]) => ({ reason, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    setLostStats({ total: data.length, lostValue: totalValue, topReasons });
    setLostProducts(
      Object.entries(productMap)
        .map(([product, v]) => ({ product, count: v.count, value: v.value, reasons: Array.from(v.reasons) }))
        .sort((a, b) => b.count - a.count)
    );
  };

  const toggleOrdered = async (item: LowStockItem) => {
    const newOrdered = !item.ordered;
    const { error } = await supabase
      .from("inventory_stock")
      .upsert({
        inventory_id: item.inventory_id,
        location: item.location,
        quantity: item.quantity,
        ordered: newOrdered,
        ordered_at: newOrdered ? new Date().toISOString() : null,
      }, { onConflict: "inventory_id,location" });

    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
    } else {
      setLowStockItems(prev => prev.map(i =>
        i.inventory_id === item.inventory_id && i.location === item.location
          ? { ...i, ordered: newOrdered }
          : i
      ));
    }
  };

  const avgRepairTime = (() => {
    const completed = repairs.filter(r => r.status >= 5);
    if (completed.length === 0) return null;
    const totalHours = completed.reduce((sum, r) => {
      const created = new Date(r.created_at).getTime();
      const updated = new Date(r.updated_at).getTime();
      return sum + (updated - created) / (1000 * 60 * 60);
    }, 0);
    const avg = totalHours / completed.length;
    if (avg < 24) return `${Math.round(avg)} timer`;
    return `${(avg / 24).toFixed(1)} dager`;
  })();

  const weeklyData = (() => {
    const weeks: Record<string, number> = {};
    const now = new Date();
    for (let i = 7; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i * 7);
      const key = `Uke ${getWeekNumber(d)}`;
      weeks[key] = 0;
    }
    repairs.forEach(r => {
      const key = `Uke ${getWeekNumber(new Date(r.created_at))}`;
      if (key in weeks) weeks[key]++;
    });
    return Object.entries(weeks).map(([name, count]) => ({ name, count }));
  })();

  const statusData = (() => {
    const counts: Record<number, number> = {};
    repairs.forEach(r => { counts[r.status] = (counts[r.status] || 0) + 1; });
    return Object.entries(counts).map(([status, count]) => ({
      name: STATUS_LABELS[Number(status)] || `Status ${status}`,
      value: count,
    }));
  })();

  const revenueData = (() => {
    const months: Record<string, number> = {};
    repairs.forEach(r => {
      if (r.estimated_price) {
        const d = new Date(r.created_at);
        const key = d.toLocaleDateString("nb-NO", { month: "short", year: "2-digit" });
        const val = parseFloat(r.estimated_price.replace(/[^0-9.,]/g, "").replace(",", "."));
        if (!isNaN(val)) months[key] = (months[key] || 0) + val;
      }
    });
    return Object.entries(months).map(([name, revenue]) => ({ name, revenue }));
  })();

  const totalRepairs = repairs.length;
  const activeRepairs = repairs.filter(r => r.status < 5).length;
  const completedRepairs = repairs.filter(r => r.status >= 5).length;

  if (loading) return <p className="text-center text-muted-foreground py-8">Laster...</p>;

  const chartTextColor = "hsl(var(--foreground))";
  const chartGridColor = "hsl(var(--border))";

  return (
    <div className="space-y-3">
      {onNavigate && <OnboardingChecklist onNavigate={onNavigate} />}
      {/* Premium KPI-bar med glow-aksenter */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="glass-card overflow-hidden relative group hover:border-[hsl(var(--accent-lime)/0.4)] transition-colors">
          <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-[hsl(var(--accent-lime))] opacity-10 blur-2xl group-hover:opacity-20 transition-opacity" />
          <CardContent className="py-4 px-5 relative">
            <p className="text-[10px] text-muted-foreground uppercase tracking-[0.15em] font-medium">Reparasjoner</p>
            <p className="text-3xl font-bold leading-tight mt-1 text-gradient-primary">{totalRepairs}</p>
            <p className="text-[11px] text-muted-foreground mt-1">{activeRepairs} aktive · {completedRepairs} fullført</p>
          </CardContent>
        </Card>
        <Card className="glass-card overflow-hidden relative group hover:border-[hsl(var(--accent-lime)/0.4)] transition-colors">
          <CardContent className="py-4 px-5 flex items-center gap-3 relative">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center ring-1 ring-primary/20">
              <Clock className="h-5 w-5 text-primary shrink-0" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-muted-foreground uppercase tracking-[0.15em] font-medium">Gj.snitt tid</p>
              <p className="text-xl font-bold leading-tight truncate mt-0.5">{avgRepairTime || "—"}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card overflow-hidden relative group hover:border-[hsl(var(--accent-lime)/0.4)] transition-colors">
          <CardContent className="py-4 px-5 flex items-center gap-3 relative">
            <div className="h-10 w-10 rounded-lg bg-[hsl(var(--accent-lime))]/10 flex items-center justify-center ring-1 ring-[hsl(var(--accent-lime))]/30">
              <CalendarCheck className="h-5 w-5 text-[hsl(var(--accent-lime))] shrink-0" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-muted-foreground uppercase tracking-[0.15em] font-medium">Dagens bookinger</p>
              <p className="text-xl font-bold leading-tight mt-0.5">{bookings.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card overflow-hidden relative group hover:border-destructive/40 transition-colors">
          <CardContent className="py-4 px-5 flex items-center gap-3 relative">
            <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center ring-1 ring-destructive/20">
              <AlertTriangle className="h-5 w-5 text-destructive shrink-0" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-muted-foreground uppercase tracking-[0.15em] font-medium">Lave lagervarsler</p>
              <p className="text-xl font-bold leading-tight mt-0.5">{lowStockItems.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tapte salg + produkter — kompakt layout */}
      <Card className="border-warning/30">
        <CardHeader className="pb-2 flex flex-row items-center justify-between gap-2 space-y-0">
          <CardTitle className="text-sm flex items-center gap-2">
            <Frown className="h-4 w-4 text-warning" />
            Tapte salg
          </CardTitle>
          <ToggleGroup type="single" value={lostFilter} onValueChange={(v) => v && setLostFilter(v as any)} size="sm">
            <ToggleGroupItem value="7" className="text-xs h-7 px-2">7d</ToggleGroupItem>
            <ToggleGroupItem value="30" className="text-xs h-7 px-2">30d</ToggleGroupItem>
            <ToggleGroupItem value="90" className="text-xs h-7 px-2">90d</ToggleGroupItem>
          </ToggleGroup>
        </CardHeader>
        <CardContent className="pb-3">
          {lostStats.total === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">Ingen tapte salg i valgt periode.</p>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              {/* Tall + grunner */}
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-md border p-2">
                    <p className="text-[10px] text-muted-foreground uppercase">Antall</p>
                    <p className="text-xl font-bold">{lostStats.total}</p>
                  </div>
                  <div className="rounded-md border p-2">
                    <p className="text-[10px] text-muted-foreground uppercase">Tapt verdi</p>
                    <p className="text-xl font-bold text-warning">{lostStats.lostValue.toLocaleString("nb-NO")} kr</p>
                  </div>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase mb-1">Topp grunner</p>
                  <div className="space-y-1">
                    {lostStats.topReasons.map((r, i) => (
                      <div key={i} className="flex items-center justify-between text-xs">
                        <span className="truncate">{r.reason}</span>
                        <Badge variant="secondary" className="text-[10px] shrink-0 ml-2">{r.count}×</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Produktliste — over 2 kolonner */}
              <div className="lg:col-span-2 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] text-muted-foreground uppercase">Mest tapte produkter</p>
                  <Input
                    value={lostProductSearch}
                    onChange={e => setLostProductSearch(e.target.value)}
                    placeholder="Søk produkt..."
                    className="h-7 text-xs max-w-[180px]"
                  />
                </div>
                <div className="border rounded-md max-h-[180px] overflow-y-auto">
                  {lostProducts
                    .filter(p => p.product.toLowerCase().includes(lostProductSearch.toLowerCase()))
                    .slice(0, 50)
                    .map((p, i) => (
                      <div key={i} className="flex items-center justify-between gap-2 text-xs px-2 py-1.5 border-b last:border-b-0 hover:bg-muted/50">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium truncate">{p.product}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{p.reasons.join(" · ")}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge variant="destructive" className="text-[10px]">{p.count}×</Badge>
                          <span className="text-warning font-semibold tabular-nums">{p.value.toLocaleString("nb-NO")} kr</span>
                        </div>
                      </div>
                    ))}
                  {lostProducts.filter(p => p.product.toLowerCase().includes(lostProductSearch.toLowerCase())).length === 0 && (
                    <p className="text-xs text-muted-foreground text-center py-3">Ingen treff.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Low stock alerts */}
      {lowStockItems.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              Produkter under minimumsbeholdning
            </CardTitle>
            <ToggleGroup type="single" value={lowStockSort} onValueChange={(v) => v && setLowStockSort(v as any)} size="sm">
              {selectedLocation === "all" && (
                <ToggleGroupItem value="location" aria-label="Sorter etter avdeling" className="text-xs gap-1 px-2 h-7">
                  <Building2 className="h-3 w-3" /> Avdeling
                </ToggleGroupItem>
              )}
              <ToggleGroupItem value="product" aria-label="Sorter etter produkt" className="text-xs gap-1 px-2 h-7">
                <ArrowDownAZ className="h-3 w-3" /> Produkt
              </ToggleGroupItem>
              <ToggleGroupItem value="type" aria-label="Sorter etter deltype" className="text-xs gap-1 px-2 h-7">
                <Wrench className="h-3 w-3" /> Type
              </ToggleGroupItem>
              <ToggleGroupItem value="model" aria-label="Sorter etter modell" className="text-xs gap-1 px-2 h-7">
                <Smartphone className="h-3 w-3" /> Modell
              </ToggleGroupItem>
            </ToggleGroup>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {(() => {
                if (lowStockSort === "location") {
                  // Group items by location
                  const grouped = new Map<string, LowStockItem[]>();
                  lowStockItems.forEach(item => {
                    const loc = item.location;
                    if (!grouped.has(loc)) grouped.set(loc, []);
                    grouped.get(loc)!.push(item);
                  });
                  return Array.from(grouped.entries()).map(([location, items]) => (
                    <Collapsible key={location} defaultOpen>
                      <CollapsibleTrigger className="flex items-center gap-2 w-full py-2 hover:bg-accent/50 rounded-md px-2 transition-colors group">
                        <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-data-[state=closed]:-rotate-90" />
                        <span className="text-sm font-semibold">{location}</span>
                        <Badge variant="secondary" className="text-[10px] ml-auto">{items.length} varer</Badge>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="space-y-1 pl-2 pb-2">
                          {items.map(item => (
                            <LowStockRow key={`${item.inventory_id}-${item.location}`} item={item} toggleOrdered={toggleOrdered} />
                          ))}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  ));
                } else if (lowStockSort === "product") {
                  // Group items by product name
                  const grouped = new Map<string, LowStockItem[]>();
                  lowStockItems.forEach(item => {
                    if (!grouped.has(item.name)) grouped.set(item.name, []);
                    grouped.get(item.name)!.push(item);
                  });
                  const sorted = Array.from(grouped.entries()).sort((a, b) => a[0].localeCompare(b[0], "nb"));
                  return sorted.map(([name, items]) => (
                    <Collapsible key={name} defaultOpen>
                      <CollapsibleTrigger className="flex items-center gap-2 w-full py-2 hover:bg-accent/50 rounded-md px-2 transition-colors group">
                        <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-data-[state=closed]:-rotate-90" />
                        <span className="text-sm font-semibold">{name}</span>
                        <Badge variant="secondary" className="text-[10px] ml-auto">{items.length} avd.</Badge>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="space-y-1 pl-2 pb-2">
                          {items.map(item => (
                            <LowStockRow key={`${item.inventory_id}-${item.location}`} item={item} toggleOrdered={toggleOrdered} showLocation />
                          ))}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  ));
                } else {
                  // type eller model
                  const keyFn = lowStockSort === "type" ? (i: LowStockItem) => detectPartType(i.name) : (i: LowStockItem) => detectModel(i.name);
                  const grouped = new Map<string, LowStockItem[]>();
                  lowStockItems.forEach(item => {
                    const key = keyFn(item);
                    if (!grouped.has(key)) grouped.set(key, []);
                    grouped.get(key)!.push(item);
                  });
                  const sorted = Array.from(grouped.entries()).sort((a, b) => a[0].localeCompare(b[0], "nb"));
                  return sorted.map(([name, items]) => (
                    <Collapsible key={name} defaultOpen>
                      <CollapsibleTrigger className="flex items-center gap-2 w-full py-2 hover:bg-accent/50 rounded-md px-2 transition-colors group">
                        <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-data-[state=closed]:-rotate-90" />
                        <span className="text-sm font-semibold">{name}</span>
                        <Badge variant="secondary" className="text-[10px] ml-auto">{items.length} varer</Badge>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="space-y-1 pl-2 pb-2">
                          {items.map(item => (
                            <div key={`${item.inventory_id}-${item.location}`}>
                              <LowStockRow item={item} toggleOrdered={toggleOrdered} showLocation={selectedLocation === "all"} />
                            </div>
                          ))}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  ));
                }
              })()}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Statistikk og trender — collapsible for å holde dashboard på én skjerm */}
      <Collapsible>
        <Card>
          <CollapsibleTrigger className="w-full">
            <CardHeader className="py-3 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-primary" />
                Statistikk, trender og mest brukte deler
              </CardTitle>
              <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="pt-0 space-y-4">
              {topParts.length > 0 && (
                <div className="space-y-1">
                  <p className="text-xs font-semibold flex items-center gap-1.5"><TrendingUp className="h-3 w-3 text-primary" /> Mest brukte deler</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1">
                    {topParts.map((part, i) => (
                      <div key={i} className="flex items-center justify-between text-xs border rounded px-2 py-1">
                        <span className="truncate">{part.name}</span>
                        <Badge variant="outline" className="text-[10px] shrink-0 ml-2">{part.count}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold mb-1">Reparasjoner per uke</p>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={weeklyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
                      <XAxis dataKey="name" fontSize={11} tick={{ fill: chartTextColor }} />
                      <YAxis allowDecimals={false} fontSize={11} tick={{ fill: chartTextColor }} />
                      <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", color: "hsl(var(--card-foreground))", borderRadius: "8px" }} />
                      <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div>
                  <p className="text-xs font-semibold mb-1">Statusfordeling</p>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name, value }) => `${name}: ${value}`} labelLine={{ stroke: chartTextColor }}>
                        {statusData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", color: "hsl(var(--card-foreground))", borderRadius: "8px" }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                {revenueData.length > 0 && (
                  <div className="lg:col-span-2">
                    <p className="text-xs font-semibold mb-1">Estimert omsetning over tid</p>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={revenueData}>
                        <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
                        <XAxis dataKey="name" fontSize={11} tick={{ fill: chartTextColor }} />
                        <YAxis fontSize={11} tick={{ fill: chartTextColor }} />
                        <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", color: "hsl(var(--card-foreground))", borderRadius: "8px" }} formatter={(v: number) => `${v.toLocaleString("nb-NO")} kr`} />
                        <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
    </div>
  );
};

function getWeekNumber(d: Date): number {
  const oneJan = new Date(d.getFullYear(), 0, 1);
  const days = Math.floor((d.getTime() - oneJan.getTime()) / 86400000);
  return Math.ceil((days + oneJan.getDay() + 1) / 7);
}

export default DashboardTab;
