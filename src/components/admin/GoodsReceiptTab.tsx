import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PackagePlus, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useCompany } from "@/hooks/use-company";
import SupplierSelect, { type Supplier } from "./SupplierManager";
import QuickAddProduct from "./QuickAddProduct";

interface GoodsReceiptTabProps {
  selectedLocation: string;
}

type InventoryItem = { id: string; name: string; sku: string | null; barcode: string | null; };

const GoodsReceiptTab = ({ selectedLocation }: GoodsReceiptTabProps) => {
  const { toast } = useToast();
  const { locationNames } = useCompany();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [form, setForm] = useState({
    inventory_id: "",
    quantity: "",
    location: selectedLocation !== "all" ? selectedLocation : "",
    supplier_id: "",
    notes: "",
  });

  useEffect(() => {
    fetchInventory();
    fetchSuppliers();
    fetchTransactions();
  }, [selectedLocation]);

  const fetchInventory = async () => {
    const { data } = await supabase.from("inventory").select("id, name, sku, barcode").order("name");
    if (data) setInventory(data as InventoryItem[]);
  };

  const fetchSuppliers = async () => {
    const { data } = await supabase.from("suppliers").select("*").order("name");
    if (data) setSuppliers(data as Supplier[]);
  };

  const fetchTransactions = async () => {
    let query = supabase
      .from("inventory_transactions")
      .select("*, inventory(name)")
      .eq("type", "receipt")
      .order("created_at", { ascending: false })
      .limit(50);
    if (selectedLocation !== "all") {
      query = query.eq("to_location", selectedLocation);
    }
    const { data } = await query;
    if (data) setTransactions(data);
  };

  const handleSubmit = async () => {
    if (!form.inventory_id || !form.quantity || !form.location) {
      toast({ title: "Feil", description: "Velg vare, antall og lokasjon.", variant: "destructive" });
      return;
    }
    const qty = parseInt(form.quantity);
    if (isNaN(qty) || qty <= 0) {
      toast({ title: "Feil", description: "Ugyldig antall.", variant: "destructive" });
      return;
    }

    const { error } = await supabase.from("inventory_transactions").insert({
      inventory_id: form.inventory_id,
      type: "receipt",
      quantity: qty,
      to_location: form.location,
      supplier_id: form.supplier_id || null,
      notes: form.notes || null,
    });

    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
      return;
    }

    // Update per-location stock (upsert inventory_stock)
    const { data: currentStock } = await supabase
      .from("inventory_stock")
      .select("quantity")
      .eq("inventory_id", form.inventory_id)
      .eq("location", form.location)
      .maybeSingle();

    const newQty = (currentStock?.quantity || 0) + qty;
    await supabase.from("inventory_stock").upsert({
      inventory_id: form.inventory_id,
      location: form.location,
      quantity: newQty,
      ordered: false,
      ordered_at: null,
    }, { onConflict: "inventory_id,location" });

    toast({ title: "Registrert", description: `${qty} enheter mottatt.` });
    setForm({ inventory_id: "", quantity: "", location: selectedLocation !== "all" ? selectedLocation : "", supplier_id: "", notes: "" });
    fetchTransactions();
  };

  const handleQuickAddCreated = (productId: string) => {
    fetchInventory();
    setForm(f => ({ ...f, inventory_id: productId }));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6 space-y-4">
          <h3 className="font-semibold flex items-center gap-2"><PackagePlus className="h-5 w-5" /> Registrer varemottak</h3>

          <div className="space-y-2">
            <div className="flex items-end gap-2">
              <div className="flex-1 space-y-1">
                <Label>Vare *</Label>
                <Select value={form.inventory_id} onValueChange={v => setForm(f => ({ ...f, inventory_id: v }))}>
                  <SelectTrigger><SelectValue placeholder="Velg vare..." /></SelectTrigger>
                  <SelectContent>
                    {inventory.map(item => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}{item.barcode ? ` [${item.barcode}]` : ""}{item.sku ? ` (${item.sku})` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button variant="outline" size="icon" onClick={() => setShowQuickAdd(true)} className="shrink-0" title="Legg til nytt produkt">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <SupplierSelect
            value={form.supplier_id}
            onValueChange={v => setForm(f => ({ ...f, supplier_id: v }))}
            suppliers={suppliers}
            onSuppliersChange={fetchSuppliers}
          />

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Antall *</Label>
              <Input type="number" min="1" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Lokasjon *</Label>
              <Select value={form.location} onValueChange={v => setForm(f => ({ ...f, location: v }))}>
                <SelectTrigger><SelectValue placeholder="Velg..." /></SelectTrigger>
                <SelectContent>
                  {locationNames.map(loc => <SelectItem key={loc} value={loc}>{loc}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Notat</Label>
            <Textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Leverandør, ordrenr, etc." rows={2} />
          </div>
          <Button onClick={handleSubmit} className="w-full">Registrer mottak</Button>
        </CardContent>
      </Card>

      <div className="space-y-2">
        <h3 className="font-semibold text-sm">Siste varemottak</h3>
        {transactions.length === 0 && <p className="text-sm text-muted-foreground">Ingen varemottak registrert.</p>}
        {transactions.map(t => (
          <Card key={t.id}>
            <CardContent className="py-3 text-sm">
              <div className="flex justify-between">
                <span className="font-medium">{t.inventory?.name || "Ukjent"}</span>
                <span className="text-muted-foreground">+{t.quantity} stk</span>
              </div>
              <p className="text-xs text-muted-foreground">{t.to_location} · {new Date(t.created_at).toLocaleDateString("nb-NO")}</p>
              {t.notes && <p className="text-xs text-muted-foreground mt-1">{t.notes}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      <QuickAddProduct
        open={showQuickAdd}
        onOpenChange={setShowQuickAdd}
        onCreated={handleQuickAddCreated}
        defaultLocation={selectedLocation !== "all" ? selectedLocation : undefined}
      />
    </div>
  );
};

export default GoodsReceiptTab;
