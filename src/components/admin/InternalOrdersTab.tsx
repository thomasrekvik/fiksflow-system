import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeftRight, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useCompany } from "@/hooks/use-company";
import QuickAddProduct from "./QuickAddProduct";

interface InternalOrdersTabProps {
  selectedLocation: string;
}

type InventoryItem = { id: string; name: string; sku: string | null; location: string | null; available_all_locations: boolean; };

const InternalOrdersTab = ({ selectedLocation }: InternalOrdersTabProps) => {
  const { toast } = useToast();
  const { locationNames } = useCompany();
  const [allInventory, setAllInventory] = useState<InventoryItem[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [form, setForm] = useState({
    from_location: "",
    inventory_id: "",
    quantity: "",
    to_location: selectedLocation !== "all" ? selectedLocation : "",
    notes: "",
  });

  useEffect(() => {
    fetchInventory();
    fetchTransactions();
  }, [selectedLocation]);

  const fetchInventory = async () => {
    const { data } = await supabase.from("inventory").select("id, name, sku, location, available_all_locations").order("name");
    if (data) setAllInventory(data as InventoryItem[]);
  };

  const fetchTransactions = async () => {
    let query = supabase.from("inventory_transactions").select("*, inventory(name)").eq("type", "internal_transfer").order("created_at", { ascending: false }).limit(50);
    if (selectedLocation !== "all") {
      query = query.or(`from_location.eq.${selectedLocation},to_location.eq.${selectedLocation}`);
    }
    const { data } = await query;
    if (data) setTransactions(data);
  };

  // Filter products based on selected source department
  const sourceProducts = form.from_location
    ? allInventory.filter(i => i.available_all_locations || i.location === form.from_location)
    : [];

  const handleSubmit = async () => {
    if (!form.inventory_id || !form.quantity || !form.from_location || !form.to_location) {
      toast({ title: "Feil", description: "Fyll ut alle felt.", variant: "destructive" });
      return;
    }
    if (form.from_location === form.to_location) {
      toast({ title: "Feil", description: "Fra og til kan ikke være samme lokasjon.", variant: "destructive" });
      return;
    }
    const qty = parseInt(form.quantity);
    if (isNaN(qty) || qty <= 0) {
      toast({ title: "Feil", description: "Ugyldig antall.", variant: "destructive" });
      return;
    }

    const { error } = await supabase.from("inventory_transactions").insert({
      inventory_id: form.inventory_id,
      type: "internal_transfer",
      quantity: qty,
      from_location: form.from_location,
      to_location: form.to_location,
      notes: form.notes || null,
    });

    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
      return;
    }

    toast({ title: "Registrert", description: `${qty} enheter overført.` });
    setForm({ from_location: "", inventory_id: "", quantity: "", to_location: selectedLocation !== "all" ? selectedLocation : "", notes: "" });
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
          <h3 className="font-semibold flex items-center gap-2"><ArrowLeftRight className="h-5 w-5" /> Ny internordre</h3>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Fra avdeling *</Label>
              <Select value={form.from_location} onValueChange={v => setForm(f => ({ ...f, from_location: v, inventory_id: "" }))}>
                <SelectTrigger><SelectValue placeholder="Velg..." /></SelectTrigger>
                <SelectContent>
                  {locationNames.map(loc => <SelectItem key={loc} value={loc}>{loc}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Til avdeling *</Label>
              <Select value={form.to_location} onValueChange={v => setForm(f => ({ ...f, to_location: v }))}>
                <SelectTrigger><SelectValue placeholder="Velg..." /></SelectTrigger>
                <SelectContent>
                  {locationNames.map(loc => <SelectItem key={loc} value={loc}>{loc}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-end gap-2">
              <div className="flex-1 space-y-1">
                <Label>Vare * {!form.from_location && <span className="text-xs text-muted-foreground">(velg avdeling først)</span>}</Label>
                <Select value={form.inventory_id} onValueChange={v => setForm(f => ({ ...f, inventory_id: v }))} disabled={!form.from_location}>
                  <SelectTrigger><SelectValue placeholder="Velg vare..." /></SelectTrigger>
                  <SelectContent>
                    {sourceProducts.map(item => (
                      <SelectItem key={item.id} value={item.id}>{item.name}{item.sku ? ` (${item.sku})` : ""}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button variant="outline" size="icon" onClick={() => setShowQuickAdd(true)} className="shrink-0" title="Legg til nytt produkt">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Antall *</Label>
            <Input type="number" min="1" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} />
          </div>

          <div className="space-y-2">
            <Label>Notat</Label>
            <Textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Grunn for overføring..." rows={2} />
          </div>
          <Button onClick={handleSubmit} className="w-full">Registrer overføring</Button>
        </CardContent>
      </Card>

      <div className="space-y-2">
        <h3 className="font-semibold text-sm">Siste internordre</h3>
        {transactions.length === 0 && <p className="text-sm text-muted-foreground">Ingen internordre registrert.</p>}
        {transactions.map(t => (
          <Card key={t.id}>
            <CardContent className="py-3 text-sm">
              <div className="flex justify-between">
                <span className="font-medium">{t.inventory?.name || "Ukjent"}</span>
                <span className="text-muted-foreground">{t.quantity} stk</span>
              </div>
              <p className="text-xs text-muted-foreground">{t.from_location} → {t.to_location} · {new Date(t.created_at).toLocaleDateString("nb-NO")}</p>
              {t.notes && <p className="text-xs text-muted-foreground mt-1">{t.notes}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      <QuickAddProduct
        open={showQuickAdd}
        onOpenChange={setShowQuickAdd}
        onCreated={handleQuickAddCreated}
        defaultLocation={form.to_location || (selectedLocation !== "all" ? selectedLocation : undefined)}
      />
    </div>
  );
};

export default InternalOrdersTab;
