import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useCompany } from "@/hooks/use-company";
import SupplierSelect, { type Supplier } from "./SupplierManager";

interface QuickAddProductProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (productId: string) => void;
  defaultLocation?: string;
}

const QuickAddProduct = ({ open, onOpenChange, onCreated, defaultLocation }: QuickAddProductProps) => {
  const { toast } = useToast();
  const { locationNames } = useCompany();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>(
    defaultLocation ? [defaultLocation] : [...locationNames]
  );
  const [form, setForm] = useState({
    name: "",
    barcode: "",
    category: "",
    sell_price: "",
    purchase_price: "",
    supplier_id: "",
    warranty_days: "",
    warranty_type: "",
  });

  useEffect(() => {
    if (open) {
      fetchSuppliers();
      setSelectedLocations(defaultLocation ? [defaultLocation] : [...locationNames]);
    }
  }, [open, defaultLocation, locationNames]);

  const fetchSuppliers = async () => {
    const { data } = await supabase.from("suppliers").select("*").order("name");
    if (data) setSuppliers(data as Supplier[]);
  };

  const toggleLocation = (loc: string) => {
    setSelectedLocations(prev =>
      prev.includes(loc) ? prev.filter(l => l !== loc) : [...prev, loc]
    );
  };

  const toggleAll = () => {
    if (selectedLocations.length === locationNames.length) {
      setSelectedLocations([]);
    } else {
      setSelectedLocations([...locationNames]);
    }
  };

  const handleSave = async () => {
    if (!form.name) {
      toast({ title: "Feil", description: "Produktnavn er påkrevd.", variant: "destructive" });
      return;
    }
    if (selectedLocations.length === 0) {
      toast({ title: "Feil", description: "Velg minst én avdeling.", variant: "destructive" });
      return;
    }

    const { data, error } = await supabase.from("inventory").insert({
      name: form.name,
      barcode: form.barcode || null,
      category: form.category || null,
      available_all_locations: selectedLocations.length === locationNames.length,
      location: selectedLocations.length === 1 ? selectedLocations[0] : null,
      price: parseFloat(form.sell_price) || 0,
      supplier_id: form.supplier_id || null,
      warranty_days: form.warranty_days ? parseInt(form.warranty_days) : null,
      warranty_type: form.warranty_type.trim() || null,
    }).select("id").single();

    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
      return;
    }

    if (data) {
      // Add product_locations entries
      const locationRows = selectedLocations.map(loc => ({
        inventory_id: data.id,
        location: loc,
      }));
      await supabase.from("product_locations").insert(locationRows);

      // Add per-location prices
      const priceRows = selectedLocations.map(loc => ({
        inventory_id: data.id,
        location: loc,
        sell_price: parseFloat(form.sell_price) || 0,
        purchase_price: parseFloat(form.purchase_price) || 0,
      }));
      await supabase.from("inventory_prices").insert(priceRows);
    }

    toast({ title: "Opprettet", description: `${form.name} er lagt til.` });
    onOpenChange(false);
    setForm({ name: "", barcode: "", category: "", sell_price: "", purchase_price: "", supplier_id: "", warranty_days: "", warranty_type: "" });
    if (data) onCreated(data.id);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nytt produkt</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Produktnavn *</Label>
            <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Produktnavn" />
          </div>
          <div className="space-y-1">
            <Label>Strekkode / ID</Label>
            <Input value={form.barcode} onChange={e => setForm(f => ({ ...f, barcode: e.target.value }))} placeholder="Strekkode eller tekst-ID" />
          </div>
          <div className="space-y-1">
            <Label>Kategori</Label>
            <Input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} placeholder="Deksler, Skjermer, etc." />
          </div>

          <SupplierSelect
            value={form.supplier_id}
            onValueChange={v => setForm(f => ({ ...f, supplier_id: v }))}
            suppliers={suppliers}
            onSuppliersChange={fetchSuppliers}
          />

          <div className="space-y-2">
            <Label>Avdelinger *</Label>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={selectedLocations.length === locationNames.length}
                  onCheckedChange={toggleAll}
                  id="loc-all"
                />
                <label htmlFor="loc-all" className="text-sm font-medium cursor-pointer">Alle avdelinger</label>
              </div>
              {locationNames.map(loc => (
                <div key={loc} className="flex items-center gap-2 ml-4">
                  <Checkbox
                    checked={selectedLocations.includes(loc)}
                    onCheckedChange={() => toggleLocation(loc)}
                    id={`loc-${loc}`}
                  />
                  <label htmlFor={`loc-${loc}`} className="text-sm cursor-pointer">{loc}</label>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Utsalgspris (kr)</Label>
              <Input type="number" value={form.sell_price} onChange={e => setForm(f => ({ ...f, sell_price: e.target.value }))} placeholder="299" />
            </div>
            <div className="space-y-1">
              <Label>Innkjøpspris (kr)</Label>
              <Input type="number" value={form.purchase_price} onChange={e => setForm(f => ({ ...f, purchase_price: e.target.value }))} placeholder="150" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Garanti (dager)</Label>
              <Input type="number" value={form.warranty_days} onChange={e => setForm(f => ({ ...f, warranty_days: e.target.value }))} placeholder="f.eks. 90" />
            </div>
            <div className="space-y-1">
              <Label>Garantitype</Label>
              <Input value={form.warranty_type} onChange={e => setForm(f => ({ ...f, warranty_type: e.target.value }))} placeholder="f.eks. Skjerm" />
            </div>
          </div>
          <Button onClick={handleSave} className="w-full">Legg til produkt</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default QuickAddProduct;
