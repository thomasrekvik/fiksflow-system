import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Save, ChevronDown, Trash2, Package, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import SupplierSelect, { type Supplier } from "./SupplierManager";
import { cn } from "@/lib/utils";

type InventoryItem = {
  id: string;
  name: string;
  sku: string | null;
  barcode: string | null;
  price: number;
  quantity_in_stock: number;
  category: string | null;
  category_id: string | null;
  location: string | null;
  available_all_locations: boolean;
  supplier_id: string | null;
  min_quantity: number;
};

type StockRecord = {
  inventory_id: string;
  quantity: number;
};

type EditableFields = {
  name: string;
  price: string;
  quantity: string;
  sku: string;
  supplier_id: string;
  min_quantity: string;
};

interface BulkInventoryEditorProps {
  categoryId: string | null;
  categoryName: string | null;
  selectedLocation?: string;
  warehouseType?: 'parts' | 'accessories';
}

const BulkInventoryEditor = ({ categoryId, categoryName, selectedLocation, warehouseType }: BulkInventoryEditorProps) => {
  const { toast } = useToast();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [stockMap, setStockMap] = useState<Map<string, number>>(new Map());
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [dirtyRows, setDirtyRows] = useState<Map<string, EditableFields>>(new Map());
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [search, setSearch] = useState("");

  const [showBulkPrice, setShowBulkPrice] = useState(false);
  const [bulkPriceMode, setBulkPriceMode] = useState<"fixed" | "percent">("fixed");
  const [bulkPriceValue, setBulkPriceValue] = useState("");

  const [showBulkSupplier, setShowBulkSupplier] = useState(false);
  const [bulkSupplierId, setBulkSupplierId] = useState("");

  const [showBulkQuantity, setShowBulkQuantity] = useState(false);
  const [bulkQuantityValue, setBulkQuantityValue] = useState("");

  const [showBulkMinQty, setShowBulkMinQty] = useState(false);
  const [bulkMinQtyValue, setBulkMinQtyValue] = useState("");

  const [showBulkCategory, setShowBulkCategory] = useState(false);
  const [bulkCategoryId, setBulkCategoryId] = useState("");
  const [allCategories, setAllCategories] = useState<{ id: string; name: string; parent_id: string | null }[]>([]);

  const [showItemDialog, setShowItemDialog] = useState(false);
  const [itemForm, setItemForm] = useState({ name: "", sku: "", barcode: "", price: "", quantity_in_stock: "", category: "", supplier_id: "", min_quantity: "", warranty_days: "", warranty_type: "" });

  const [allCategoryIds, setAllCategoryIds] = useState<string[]>([]);

  const hasLocation = selectedLocation && selectedLocation !== "all";

  useEffect(() => {
    const fetchDescendants = async () => {
      if (!categoryId) { setAllCategoryIds([]); return; }
      const { data } = await supabase.from("product_categories").select("id, parent_id");
      if (!data) { setAllCategoryIds([categoryId]); return; }
      const childMap = new Map<string, string[]>();
      data.forEach(c => {
        const p = c.parent_id || "__root__";
        if (!childMap.has(p)) childMap.set(p, []);
        childMap.get(p)!.push(c.id);
      });
      const ids: string[] = [];
      const collect = (id: string) => { ids.push(id); (childMap.get(id) || []).forEach(collect); };
      collect(categoryId);
      setAllCategoryIds(ids);
    };
    fetchDescendants();
  }, [categoryId]);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    let query = supabase.from("inventory").select("*").order("name");
    if (warehouseType) {
      query = query.eq("warehouse_type", warehouseType);
    }
    if (hasLocation) {
      query = query.or(`location.eq.${selectedLocation},location.is.null,available_all_locations.eq.true`);
    }
    if (categoryId && allCategoryIds.length > 0) {
      query = query.in("category_id", allCategoryIds);
    }
    const { data } = await query;
    const inventoryItems = (data || []) as InventoryItem[];
    setItems(inventoryItems);

    // Fetch per-location stock
    if (hasLocation && inventoryItems.length > 0) {
      const ids = inventoryItems.map(i => i.id);
      const { data: stockData } = await supabase
        .from("inventory_stock")
        .select("inventory_id, quantity")
        .eq("location", selectedLocation!)
        .in("inventory_id", ids);
      const map = new Map<string, number>();
      (stockData || []).forEach((s: StockRecord) => map.set(s.inventory_id, s.quantity));
      setStockMap(map);
    } else {
      setStockMap(new Map());
    }

    setLoading(false);
  }, [selectedLocation, categoryId, allCategoryIds, hasLocation, warehouseType]);

  const fetchSuppliers = useCallback(async () => {
    const { data } = await supabase.from("suppliers").select("*").order("name");
    if (data) setSuppliers(data as Supplier[]);
  }, []);

  const fetchAllCategories = useCallback(async () => {
    const { data } = await supabase.from("product_categories").select("id, name, parent_id").order("name");
    if (data) setAllCategories(data);
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);
  useEffect(() => { fetchSuppliers(); }, [fetchSuppliers]);
  useEffect(() => { fetchAllCategories(); }, [fetchAllCategories]);

  useEffect(() => {
    setSelected(new Set());
    setDirtyRows(new Map());
  }, [categoryId]);

  const getLocationQty = (item: InventoryItem): number => {
    return stockMap.get(item.id) ?? 0;
  };

  const getEditable = (item: InventoryItem): EditableFields => {
    if (dirtyRows.has(item.id)) return dirtyRows.get(item.id)!;
    return {
      name: item.name,
      price: String(item.price),
      quantity: hasLocation ? String(getLocationQty(item)) : "",
      sku: item.sku || "",
      supplier_id: item.supplier_id || "",
      min_quantity: String(item.min_quantity || 0),
    };
  };

  const updateField = (id: string, field: keyof EditableFields, value: string) => {
    const item = items.find(i => i.id === id);
    if (!item) return;
    const current = getEditable(item);
    setDirtyRows(prev => new Map(prev).set(id, { ...current, [field]: value }));
  };

  const isDirty = (item: InventoryItem): boolean => {
    const edited = dirtyRows.get(item.id);
    if (!edited) return false;
    const origQty = hasLocation ? String(getLocationQty(item)) : "";
    return (
      edited.name !== item.name ||
      edited.price !== String(item.price) ||
      edited.quantity !== origQty ||
      edited.sku !== (item.sku || "") ||
      edited.supplier_id !== (item.supplier_id || "") ||
      edited.min_quantity !== String(item.min_quantity || 0)
    );
  };

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === filtered.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map(i => i.id)));
    }
  };

  const handleSaveAll = async () => {
    const updates: { id: string; fields: EditableFields }[] = [];
    dirtyRows.forEach((fields, id) => {
      const item = items.find(i => i.id === id);
      if (item && isDirty(item)) updates.push({ id, fields });
    });
    if (updates.length === 0) {
      toast({ title: "Ingen endringer", description: "Det er ingen endringer å lagre." });
      return;
    }

    let errorCount = 0;
    for (const { id, fields } of updates) {
      // Update inventory (name, price, sku, supplier, min_quantity)
      const { error } = await supabase.from("inventory").update({
        name: fields.name,
        price: parseFloat(fields.price) || 0,
        sku: fields.sku || null,
        supplier_id: fields.supplier_id || null,
        min_quantity: parseInt(fields.min_quantity) || 0,
      }).eq("id", id);
      if (error) errorCount++;

      // Update per-location stock if location selected and quantity changed
      if (hasLocation && fields.quantity !== "") {
        const qty = parseInt(fields.quantity) || 0;
        const { error: stockError } = await supabase
          .from("inventory_stock")
          .upsert({
            inventory_id: id,
            location: selectedLocation!,
            quantity: qty,
          }, { onConflict: "inventory_id,location" });
        if (stockError) errorCount++;
      }
    }

    if (errorCount > 0) {
      toast({ title: "Feil", description: `${errorCount} av ${updates.length} oppdateringer feilet.`, variant: "destructive" });
    } else {
      toast({ title: "Lagret", description: `${updates.length} varer oppdatert.` });
    }
    setDirtyRows(new Map());
    fetchItems();
  };

  const applyBulkPrice = () => {
    const val = parseFloat(bulkPriceValue);
    if (isNaN(val)) return;
    selected.forEach(id => {
      const item = items.find(i => i.id === id);
      if (!item) return;
      const current = getEditable(item);
      let newPrice: number;
      if (bulkPriceMode === "fixed") {
        newPrice = val;
      } else {
        newPrice = Math.round((parseFloat(current.price) || 0) * (1 + val / 100));
      }
      setDirtyRows(prev => new Map(prev).set(id, { ...current, price: String(newPrice) }));
    });
    setShowBulkPrice(false);
    setBulkPriceValue("");
  };

  const applyBulkSupplier = () => {
    selected.forEach(id => {
      const item = items.find(i => i.id === id);
      if (!item) return;
      const current = getEditable(item);
      setDirtyRows(prev => new Map(prev).set(id, { ...current, supplier_id: bulkSupplierId }));
    });
    setShowBulkSupplier(false);
    setBulkSupplierId("");
  };

  const applyBulkQuantity = async () => {
    if (!hasLocation) {
      toast({ title: "Velg avdeling", description: "Du må velge en avdeling for å endre antall.", variant: "destructive" });
      return;
    }
    const qty = parseInt(bulkQuantityValue);
    if (isNaN(qty)) return;
    const ids = Array.from(selected);
    let errorCount = 0;
    for (const id of ids) {
      const { error } = await supabase.from("inventory_stock").upsert({
        inventory_id: id,
        location: selectedLocation!,
        quantity: qty,
      }, { onConflict: "inventory_id,location" });
      if (error) errorCount++;
    }
    if (errorCount > 0) {
      toast({ title: "Feil", description: `${errorCount} oppdateringer feilet.`, variant: "destructive" });
    } else {
      toast({ title: "Oppdatert", description: `Antall satt til ${qty} på ${ids.length} varer.` });
    }
    setShowBulkQuantity(false);
    setBulkQuantityValue("");
    fetchItems();
  };

  const applyBulkMinQty = async () => {
    const qty = parseInt(bulkMinQtyValue);
    if (isNaN(qty)) return;
    const ids = Array.from(selected);
    const { error } = await supabase.from("inventory").update({ min_quantity: qty }).in("id", ids);
    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Oppdatert", description: `Min. antall satt til ${qty} på ${ids.length} varer.` });
    }
    setShowBulkMinQty(false);
    setBulkMinQtyValue("");
    fetchItems();
  };

  const applyBulkCategory = async () => {
    if (!bulkCategoryId) return;
    const ids = Array.from(selected);
    const catName = allCategories.find(c => c.id === bulkCategoryId)?.name || null;
    const { error } = await supabase.from("inventory").update({
      category_id: bulkCategoryId,
      category: catName,
    }).in("id", ids);
    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Flyttet", description: `${ids.length} varer flyttet til ${catName}.` });
      setSelected(new Set());
    }
    setShowBulkCategory(false);
    setBulkCategoryId("");
    fetchItems();
  };

  const handleBulkDelete = async () => {
    if (selected.size === 0) return;
    let errorCount = 0;
    for (const id of selected) {
      const { error } = await supabase.from("inventory").delete().eq("id", id);
      if (error) errorCount++;
    }
    if (errorCount > 0) {
      toast({ title: "Feil", description: `${errorCount} slettinger feilet.`, variant: "destructive" });
    } else {
      toast({ title: "Slettet", description: `${selected.size} varer fjernet.` });
    }
    setSelected(new Set());
    fetchItems();
  };

  const openCreate = () => {
    setItemForm({ name: "", sku: "", barcode: "", price: "", quantity_in_stock: "", category: categoryName || "", supplier_id: "", min_quantity: "", warranty_days: "", warranty_type: "" });
    setShowItemDialog(true);
  };

  const handleCreateItem = async () => {
    if (!itemForm.name) {
      toast({ title: "Feil", description: "Navn er påkrevd.", variant: "destructive" });
      return;
    }
    const { data: newItem, error } = await supabase.from("inventory").insert({
      name: itemForm.name,
      sku: itemForm.sku || null,
      barcode: itemForm.barcode || null,
      price: parseFloat(itemForm.price) || 0,
      quantity_in_stock: 0,
      category: itemForm.category || null,
      category_id: categoryId,
      supplier_id: itemForm.supplier_id || null,
      available_all_locations: true,
      min_quantity: parseInt(itemForm.min_quantity) || 0,
      warehouse_type: warehouseType || 'accessories',
    }).select().single();

    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
    } else {
      // If location selected, create initial stock record
      if (hasLocation && newItem) {
        const qty = parseInt(itemForm.quantity_in_stock) || 0;
        await supabase.from("inventory_stock").insert({
          inventory_id: newItem.id,
          location: selectedLocation!,
          quantity: qty,
        });
      }
      toast({ title: "Opprettet", description: "Varen er lagt til." });
      setShowItemDialog(false);
      fetchItems();
    }
  };

  const supplierName = (id: string | null) => {
    if (!id) return "—";
    return suppliers.find(s => s.id === id)?.name || "—";
  };

  const filtered = items.filter(i =>
    i.name.toLowerCase().includes(search.toLowerCase()) ||
    (i.sku && i.sku.toLowerCase().includes(search.toLowerCase()))
  );

  const dirtyCount = items.filter(i => isDirty(i)).length;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h3 className="font-semibold text-lg">{categoryName || "Alle produkter"}</h3>
          <p className="text-sm text-muted-foreground">{filtered.length} produkter</p>
        </div>
        <div className="flex items-center gap-2">
          <Input placeholder="Søk..." value={search} onChange={e => setSearch(e.target.value)} className="w-48" />
          <Button onClick={openCreate} size="sm" className="gap-1"><Plus className="h-4 w-4" /> Ny vare</Button>
        </div>
      </div>

      {selected.size > 0 && (
        <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
          <Badge variant="secondary">{selected.size} valgt</Badge>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1">Handlinger <ChevronDown className="h-3 w-3" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setShowBulkPrice(true)}>Endre pris</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowBulkQuantity(true)} disabled={!hasLocation}>Endre antall {hasLocation ? `(${selectedLocation})` : "(velg avd.)"}</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowBulkMinQty(true)}>Endre min. antall</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowBulkSupplier(true)}>Endre leverandør</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowBulkCategory(true)}>Flytt til kategori</DropdownMenuItem>
              <DropdownMenuItem onClick={handleBulkDelete} className="text-destructive">Slett valgte</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      {dirtyCount > 0 && (
        <div className="flex items-center gap-2 p-2 bg-primary/10 border border-primary/20 rounded-md">
          <span className="text-sm font-medium">{dirtyCount} endringer ikke lagret</span>
          <Button size="sm" onClick={handleSaveAll} className="gap-1 ml-auto"><Save className="h-4 w-4" /> Lagre alle endringer</Button>
        </div>
      )}

      {loading ? (
        <p className="text-center text-muted-foreground py-8">Laster...</p>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 space-y-2">
          <Package className="h-12 w-12 text-muted-foreground mx-auto" />
          <p className="text-muted-foreground">Ingen produkter i denne kategorien.</p>
        </div>
      ) : (
        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox checked={selected.size === filtered.length && filtered.length > 0} onCheckedChange={toggleAll} />
                </TableHead>
                <TableHead>Navn</TableHead>
                <TableHead className="w-24">Pris</TableHead>
                <TableHead className="w-20">På lager</TableHead>
                <TableHead className="w-24">Min. på lager</TableHead>
                <TableHead className="w-28">SKU</TableHead>
                <TableHead className="w-36">Leverandør</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(item => {
                const fields = getEditable(item);
                const dirty = isDirty(item);
                return (
                  <TableRow key={item.id} className={cn(dirty && "bg-accent/50")}>
                    <TableCell>
                      <Checkbox checked={selected.has(item.id)} onCheckedChange={() => toggleSelect(item.id)} />
                    </TableCell>
                    <TableCell>
                      <Input value={fields.name} onChange={e => updateField(item.id, "name", e.target.value)} className="h-8 border-0 bg-transparent px-1 focus-visible:ring-1" />
                    </TableCell>
                    <TableCell>
                      <Input type="number" value={fields.price} onChange={e => updateField(item.id, "price", e.target.value)} className="h-8 border-0 bg-transparent px-1 w-20 focus-visible:ring-1" />
                    </TableCell>
                    <TableCell>
                      {hasLocation ? (
                        <Input
                          type="number"
                          value={fields.quantity}
                          onChange={e => updateField(item.id, "quantity", e.target.value)}
                          className="h-8 border-0 bg-transparent px-1 w-16 focus-visible:ring-1"
                        />
                      ) : (
                        <span className="text-sm text-muted-foreground px-1" title="Velg avdeling for å endre antall">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        value={fields.min_quantity}
                        onChange={e => updateField(item.id, "min_quantity", e.target.value)}
                        className="h-8 border-0 bg-transparent px-1 w-20 focus-visible:ring-1"
                      />
                    </TableCell>
                    <TableCell>
                      <Input value={fields.sku} onChange={e => updateField(item.id, "sku", e.target.value)} className="h-8 border-0 bg-transparent px-1 w-24 focus-visible:ring-1" placeholder="—" />
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">{supplierName(fields.supplier_id || item.supplier_id)}</span>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Bulk price dialog */}
      <Dialog open={showBulkPrice} onOpenChange={setShowBulkPrice}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Endre pris på {selected.size} varer</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="flex gap-2">
              <Button variant={bulkPriceMode === "fixed" ? "default" : "outline"} size="sm" onClick={() => setBulkPriceMode("fixed")}>Fast pris</Button>
              <Button variant={bulkPriceMode === "percent" ? "default" : "outline"} size="sm" onClick={() => setBulkPriceMode("percent")}>Prosent (%)</Button>
            </div>
            <Input type="number" placeholder={bulkPriceMode === "fixed" ? "Ny pris (kr)" : "Endring i % (f.eks. 10 eller -15)"} value={bulkPriceValue} onChange={e => setBulkPriceValue(e.target.value)} />
            <Button onClick={applyBulkPrice} className="w-full">Bruk på valgte</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bulk supplier dialog */}
      <Dialog open={showBulkSupplier} onOpenChange={setShowBulkSupplier}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Endre leverandør på {selected.size} varer</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <SupplierSelect value={bulkSupplierId} onValueChange={setBulkSupplierId} suppliers={suppliers} onSuppliersChange={fetchSuppliers} />
            <Button onClick={applyBulkSupplier} className="w-full">Bruk på valgte</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bulk quantity dialog */}
      <Dialog open={showBulkQuantity} onOpenChange={setShowBulkQuantity}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Sett antall på {selected.size} varer</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Avdeling: <strong>{selectedLocation}</strong></p>
            <Input type="number" placeholder="Nytt antall" value={bulkQuantityValue} onChange={e => setBulkQuantityValue(e.target.value)} />
            <Button onClick={applyBulkQuantity} className="w-full">Bruk på valgte</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bulk min quantity dialog */}
      <Dialog open={showBulkMinQty} onOpenChange={setShowBulkMinQty}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Sett min. antall på {selected.size} varer</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Input type="number" placeholder="Nytt minimumsantall" value={bulkMinQtyValue} onChange={e => setBulkMinQtyValue(e.target.value)} />
            <Button onClick={applyBulkMinQty} className="w-full">Bruk på valgte</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bulk category dialog */}
      <Dialog open={showBulkCategory} onOpenChange={setShowBulkCategory}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Flytt {selected.size} varer til kategori</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Select value={bulkCategoryId} onValueChange={setBulkCategoryId}>
              <SelectTrigger><SelectValue placeholder="Velg kategori..." /></SelectTrigger>
              <SelectContent>
                {(() => {
                  const catMap = new Map(allCategories.map(c => [c.id, c]));
                  const labelFor = (c: { id: string; name: string; parent_id: string | null }) => {
                    const parts: string[] = [c.name];
                    let cur = c.parent_id;
                    while (cur) {
                      const p = catMap.get(cur);
                      if (!p) break;
                      parts.unshift(p.name);
                      cur = p.parent_id;
                    }
                    return parts.join(" › ");
                  };
                  return [...allCategories]
                    .map(c => ({ ...c, label: labelFor(c) }))
                    .sort((a, b) => a.label.localeCompare(b.label, "nb"))
                    .map(c => <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>);
                })()}
              </SelectContent>
            </Select>
            <Button onClick={applyBulkCategory} className="w-full" disabled={!bulkCategoryId}>Flytt valgte</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showItemDialog} onOpenChange={setShowItemDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Ny vare</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Navn *</Label>
              <Input value={itemForm.name} onChange={e => setItemForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Pris (kr)</Label>
                <Input type="number" value={itemForm.price} onChange={e => setItemForm(f => ({ ...f, price: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label>Antall{hasLocation ? ` (${selectedLocation})` : ""}</Label>
                <Input type="number" value={itemForm.quantity_in_stock} onChange={e => setItemForm(f => ({ ...f, quantity_in_stock: e.target.value }))} disabled={!hasLocation} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>SKU</Label>
                <Input value={itemForm.sku} onChange={e => setItemForm(f => ({ ...f, sku: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label>Min. på lager</Label>
                <Input type="number" value={itemForm.min_quantity} onChange={e => setItemForm(f => ({ ...f, min_quantity: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Strekkode</Label>
              <Input value={itemForm.barcode} onChange={e => setItemForm(f => ({ ...f, barcode: e.target.value }))} />
            </div>
            <SupplierSelect
              value={itemForm.supplier_id}
              onValueChange={v => setItemForm(f => ({ ...f, supplier_id: v }))}
              suppliers={suppliers}
              onSuppliersChange={fetchSuppliers}
            />
            <Button onClick={handleCreateItem} className="w-full">Legg til vare</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BulkInventoryEditor;
