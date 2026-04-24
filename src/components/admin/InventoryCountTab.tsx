import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCompany } from "@/hooks/use-company";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { ClipboardCheck, History, Plus, CheckCircle, ArrowLeft, Eye } from "lucide-react";

interface InventoryCountTabProps {
  selectedLocation: string;
}

type CountSession = {
  id: string;
  location: string;
  category_filter: string | null;
  status: string;
  counted_by_email: string | null;
  completed_at: string | null;
  notes: string | null;
  created_at: string;
};

type CountItem = {
  id: string;
  count_id: string;
  inventory_id: string;
  product_name: string;
  system_quantity: number;
  counted_quantity: number | null;
  discrepancy: number | null;
};

const InventoryCountTab = ({ selectedLocation }: InventoryCountTabProps) => {
  const { locationNames } = useCompany();
  const [view, setView] = useState<"start" | "counting" | "history" | "detail">("start");
  const [categories, setCategories] = useState<{ id: string; name: string; parent_id: string | null }[]>([]);
  const [countLocation, setCountLocation] = useState(selectedLocation !== "all" ? selectedLocation : (locationNames[0] || ""));
  const [catLevels, setCatLevels] = useState<(string | null)[]>([null, null, null, null]);
  const [activeSession, setActiveSession] = useState<CountSession | null>(null);
  const [countItems, setCountItems] = useState<CountItem[]>([]);
  const [notes, setNotes] = useState("");
  const [historyCounts, setHistoryCounts] = useState<CountSession[]>([]);
  const [detailItems, setDetailItems] = useState<CountItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    const { data } = await supabase.from("product_categories").select("id, name, parent_id").order("name");
    if (data) setCategories(data);
  };

  // Map: parent_id (or "__root__") -> children, sorted by name
  const childrenMap = (() => {
    const map = new Map<string, { id: string; name: string; parent_id: string | null }[]>();
    categories.forEach(c => {
      const key = c.parent_id || "__root__";
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(c);
    });
    map.forEach(arr => arr.sort((a, b) => a.name.localeCompare(b.name, "nb")));
    return map;
  })();

  const childrenOf = (parentId: string | null) =>
    childrenMap.get(parentId || "__root__") || [];

  const setLevel = (idx: number, value: string | null) => {
    setCatLevels(prev => {
      const next = [...prev];
      next[idx] = value;
      // Reset deeper levels
      for (let i = idx + 1; i < next.length; i++) next[i] = null;
      return next;
    });
  };

  const resetCategory = () => setCatLevels([null, null, null, null]);

  // Deepest selected category id
  const effectiveCategoryId = [...catLevels].reverse().find(v => v) || null;

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    let query = supabase.from("inventory_counts").select("*").order("created_at", { ascending: false });
    if (selectedLocation !== "all") query = query.eq("location", selectedLocation);
    const { data } = await query;
    if (data) setHistoryCounts(data as CountSession[]);
    setLoading(false);
  }, [selectedLocation]);

  const startCount = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { toast.error("Ikke innlogget"); return; }

      // Build set of category IDs (selected + all descendants) if a category is filtered
      let categoryIds: string[] | null = null;
      let selectedCategoryName: string | null = null;
      if (effectiveCategoryId) {
        const { data: allCats } = await supabase.from("product_categories").select("id, name, parent_id");
        if (allCats) {
          const childMap = new Map<string, string[]>();
          allCats.forEach(c => {
            const p = c.parent_id || "__root__";
            if (!childMap.has(p)) childMap.set(p, []);
            childMap.get(p)!.push(c.id);
          });
          const ids: string[] = [];
          const collect = (id: string) => { ids.push(id); (childMap.get(id) || []).forEach(collect); };
          collect(effectiveCategoryId);
          categoryIds = ids;
          // Build breadcrumb name from selected levels
          const names = catLevels
            .filter(Boolean)
            .map(id => allCats.find(c => c.id === id)?.name)
            .filter(Boolean) as string[];
          selectedCategoryName = names.join(" › ") || null;
        }
      }

      // Fetch inventory items matching filters
      let query = supabase.from("inventory").select("id, name, quantity_in_stock, category, category_id, location, available_all_locations");
      if (categoryIds) {
        query = query.in("category_id", categoryIds);
      }
      // Filter by location: items at this location OR available at all locations
      query = query.or(`location.eq.${countLocation},available_all_locations.eq.true`);

      const { data: items, error: itemsError } = await query;
      if (itemsError) throw itemsError;
      if (!items || items.length === 0) {
        toast.error("Ingen produkter funnet med disse filtrene");
        setLoading(false);
        return;
      }

      // Create count session
      const { data: session, error: sessionError } = await supabase.from("inventory_counts").insert({
        location: countLocation,
        category_filter: selectedCategoryName,
        counted_by: user.id,
        counted_by_email: user.email,
      }).select().single();

      if (sessionError) throw sessionError;

      // Create count items with system quantity snapshot
      const countItemsData = items.map(item => ({
        count_id: session.id,
        inventory_id: item.id,
        product_name: item.name,
        system_quantity: item.quantity_in_stock,
      }));

      const { data: insertedItems, error: insertError } = await supabase
        .from("inventory_count_items")
        .insert(countItemsData)
        .select();

      if (insertError) throw insertError;

      setActiveSession(session as CountSession);
      setCountItems((insertedItems || []) as CountItem[]);
      setView("counting");
      toast.success(`Telling startet — ${items.length} produkter`);
    } catch (err: any) {
      toast.error("Feil ved start av telling: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateCountedQuantity = async (itemId: string, value: string) => {
    const num = value === "" ? null : parseInt(value, 10);
    if (value !== "" && isNaN(num as number)) return;

    // Update locally for instant feedback
    setCountItems(prev => prev.map(item =>
      item.id === itemId
        ? { ...item, counted_quantity: num, discrepancy: num !== null ? num - item.system_quantity : null }
        : item
    ));

    // Update in DB
    await supabase.from("inventory_count_items").update({ counted_quantity: num }).eq("id", itemId);
  };

  const completeCount = async () => {
    if (!activeSession) return;
    const uncounted = countItems.filter(i => i.counted_quantity === null).length;
    if (uncounted > 0) {
      const ok = confirm(`${uncounted} produkter er ikke telt. Vil du fullføre likevel?`);
      if (!ok) return;
    }

    const { error } = await supabase.from("inventory_counts").update({
      status: "completed",
      completed_at: new Date().toISOString(),
      notes: notes || null,
    }).eq("id", activeSession.id);

    if (error) {
      toast.error("Feil: " + error.message);
      return;
    }

    toast.success("Telling fullført!");
    setActiveSession(null);
    setCountItems([]);
    setNotes("");
    setView("start");
  };

  const viewDetail = async (session: CountSession) => {
    const { data } = await supabase
      .from("inventory_count_items")
      .select("*")
      .eq("count_id", session.id)
      .order("product_name");
    setDetailItems((data || []) as CountItem[]);
    setActiveSession(session);
    setView("detail");
  };

  const showHistory = () => {
    fetchHistory();
    setView("history");
  };

  if (view === "counting" && activeSession) {
    const totalItems = countItems.length;
    const counted = countItems.filter(i => i.counted_quantity !== null).length;
    const discrepancies = countItems.filter(i => i.discrepancy !== null && i.discrepancy !== 0).length;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">Telling pågår — {activeSession.location}</h2>
            {activeSession.category_filter && (
              <p className="text-sm text-muted-foreground">Kategori: {activeSession.category_filter}</p>
            )}
            <p className="text-sm text-muted-foreground">Telt {counted} av {totalItems} • {discrepancies} avvik</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => { setView("start"); setActiveSession(null); }}>
              <ArrowLeft className="h-4 w-4 mr-1" /> Avbryt
            </Button>
            <Button onClick={completeCount}>
              <CheckCircle className="h-4 w-4 mr-1" /> Fullfør telling
            </Button>
          </div>
        </div>

        <Textarea
          placeholder="Notater (valgfritt)..."
          value={notes}
          onChange={e => setNotes(e.target.value)}
          className="h-20"
        />

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produkt</TableHead>
                <TableHead className="w-[120px] text-center">System</TableHead>
                <TableHead className="w-[120px] text-center">Telt</TableHead>
                <TableHead className="w-[120px] text-center">Avvik</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {countItems.map(item => (
                <TableRow key={item.id} className={
                  item.discrepancy !== null && item.discrepancy !== 0
                    ? "bg-destructive/10"
                    : item.counted_quantity !== null
                    ? "bg-green-500/10"
                    : ""
                }>
                  <TableCell className="font-medium">{item.product_name}</TableCell>
                  <TableCell className="text-center">{item.system_quantity}</TableCell>
                  <TableCell className="text-center">
                    <Input
                      type="number"
                      min={0}
                      className="w-20 mx-auto text-center"
                      value={item.counted_quantity ?? ""}
                      onChange={e => updateCountedQuantity(item.id, e.target.value)}
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    {item.discrepancy !== null ? (
                      <Badge variant={item.discrepancy === 0 ? "secondary" : "destructive"}>
                        {item.discrepancy > 0 ? "+" : ""}{item.discrepancy}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  }

  if (view === "detail" && activeSession) {
    const discrepancies = detailItems.filter(i => i.discrepancy !== null && i.discrepancy !== 0).length;
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">Telledetaljer — {activeSession.location}</h2>
            <p className="text-sm text-muted-foreground">
              {new Date(activeSession.created_at).toLocaleDateString("nb-NO")} • {activeSession.counted_by_email} • {discrepancies} avvik
            </p>
            {activeSession.notes && <p className="text-sm mt-1">{activeSession.notes}</p>}
          </div>
          <Button variant="outline" onClick={() => { setView("history"); setActiveSession(null); }}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Tilbake
          </Button>
        </div>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produkt</TableHead>
                <TableHead className="text-center">System</TableHead>
                <TableHead className="text-center">Telt</TableHead>
                <TableHead className="text-center">Avvik</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {detailItems.map(item => (
                <TableRow key={item.id} className={
                  item.discrepancy !== null && item.discrepancy !== 0 ? "bg-destructive/10" : ""
                }>
                  <TableCell>{item.product_name}</TableCell>
                  <TableCell className="text-center">{item.system_quantity}</TableCell>
                  <TableCell className="text-center">{item.counted_quantity ?? "—"}</TableCell>
                  <TableCell className="text-center">
                    {item.discrepancy !== null ? (
                      <Badge variant={item.discrepancy === 0 ? "secondary" : "destructive"}>
                        {item.discrepancy > 0 ? "+" : ""}{item.discrepancy}
                      </Badge>
                    ) : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  }

  if (view === "history") {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Tellehistorikk</h2>
          <Button variant="outline" onClick={() => setView("start")}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Tilbake
          </Button>
        </div>
        {loading ? (
          <p className="text-muted-foreground">Laster...</p>
        ) : historyCounts.length === 0 ? (
          <p className="text-muted-foreground">Ingen tellinger ennå.</p>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Dato</TableHead>
                  <TableHead>Lokasjon</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Telt av</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {historyCounts.map(c => (
                  <TableRow key={c.id}>
                    <TableCell>{new Date(c.created_at).toLocaleDateString("nb-NO")}</TableCell>
                    <TableCell>{c.location}</TableCell>
                    <TableCell>{c.category_filter || "Alle"}</TableCell>
                    <TableCell>{c.counted_by_email || "—"}</TableCell>
                    <TableCell>
                      <Badge variant={c.status === "completed" ? "default" : "secondary"}>
                        {c.status === "completed" ? "Fullført" : "Pågår"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost" onClick={() => viewDetail(c)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    );
  }

  // Start view
  return (
    <div className="space-y-6">
      <div className="flex gap-3">
        <Button variant="outline" onClick={showHistory}>
          <History className="h-4 w-4 mr-1" /> Historikk
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5" /> Ny varetelling
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1 block">Lokasjon</label>
            <Select value={countLocation} onValueChange={setCountLocation}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {locationNames.map(loc => <SelectItem key={loc} value={loc}>{loc}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-medium">Kategori (valgfritt)</label>
              {effectiveCategoryId && (
                <Button variant="ghost" size="sm" onClick={resetCategory} className="h-7 text-xs">
                  Tøm
                </Button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {catLevels.map((selected, idx) => {
                const parentId = idx === 0 ? null : catLevels[idx - 1];
                if (idx > 0 && !catLevels[idx - 1]) return null;
                const options = childrenOf(parentId);
                if (options.length === 0) return null;
                const labels = ["Type", "Merke", "Del", "Modell"];
                return (
                  <Select
                    key={idx}
                    value={selected || "__all__"}
                    onValueChange={v => setLevel(idx, v === "__all__" ? null : v)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={labels[idx]} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__all__">Alle {labels[idx].toLowerCase()}</SelectItem>
                      {options.map(opt => (
                        <SelectItem key={opt.id} value={opt.id}>{opt.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                );
              })}
            </div>
          </div>
          <Button onClick={startCount} disabled={loading}>
            <Plus className="h-4 w-4 mr-1" /> Start telling
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default InventoryCountTab;
