import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { UNIT_TYPES, BRANDS, PART_TYPES } from "@/lib/constants";
import CategoryTree from "./CategoryTree";
import BulkInventoryEditor from "./BulkInventoryEditor";
import SupplierSelect, { type Supplier } from "./SupplierManager";

interface PartsInventoryTabProps {
  selectedLocation?: string;
}

const PartsInventoryTab = ({ selectedLocation }: PartsInventoryTabProps) => {
  const { toast } = useToast();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedCategoryName, setSelectedCategoryName] = useState<string | null>(null);

  // Add part dialog
  const [showDialog, setShowDialog] = useState(false);
  const [unit, setUnit] = useState("");
  const [brand, setBrand] = useState("");
  const [partType, setPartType] = useState("");
  const [model, setModel] = useState("");
  const [price, setPrice] = useState("");
  const [minQty, setMinQty] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [quantity, setQuantity] = useState("");

  // Custom new values for inline creation
  const [customBrand, setCustomBrand] = useState("");
  const [showCustomBrand, setShowCustomBrand] = useState(false);
  const [customPartType, setCustomPartType] = useState("");
  const [showCustomPartType, setShowCustomPartType] = useState(false);

  const hasLocation = selectedLocation && selectedLocation !== "all";

  const generatedName = brand && model && partType
    ? `${brand} ${model} ${partType}`
    : "";

  const availableBrands = unit ? (BRANDS[unit] || []) : [];

  const fetchSuppliers = useCallback(async () => {
    const { data } = await supabase.from("suppliers").select("*").order("name");
    if (data) setSuppliers(data as Supplier[]);
  }, []);

  useEffect(() => { fetchSuppliers(); }, [fetchSuppliers]);

  const resetForm = () => {
    setUnit(""); setBrand(""); setPartType(""); setModel("");
    setPrice(""); setMinQty(""); setSupplierId(""); setQuantity("");
    setCustomBrand(""); setShowCustomBrand(false);
    setCustomPartType(""); setShowCustomPartType(false);
  };

  const ensureCategory = async (parentId: string | null, name: string): Promise<string | null> => {
    // Check if category exists
    let query = supabase.from("product_categories").select("id").eq("name", name);
    if (parentId) {
      query = query.eq("parent_id", parentId);
    } else {
      query = query.is("parent_id", null);
    }
    const { data } = await query.maybeSingle();
    if (data) return data.id;

    // Create it
    const { data: created, error } = await supabase.from("product_categories").insert({
      name,
      parent_id: parentId,
    }).select("id").single();
    if (error) return null;
    return created.id;
  };

  const handleCreate = async () => {
    const finalBrand = showCustomBrand ? customBrand : brand;
    const finalPartType = showCustomPartType ? customPartType : partType;
    const finalName = finalBrand && model && finalPartType ? `${finalBrand} ${model} ${finalPartType}` : "";

    if (!finalName) {
      toast({ title: "Feil", description: "Fyll ut alle feltene.", variant: "destructive" });
      return;
    }

    // Ensure category hierarchy: Unit type > Brand > Brand+PartType
    const unitCategoryName = unit === "Mobil" ? "Telefon" : unit;
    const unitCatId = await ensureCategory(null, unitCategoryName);
    if (!unitCatId) { toast({ title: "Feil", description: "Kunne ikke opprette enhetskategori.", variant: "destructive" }); return; }

    const brandCatId = await ensureCategory(unitCatId, finalBrand);
    if (!brandCatId) { toast({ title: "Feil", description: "Kunne ikke opprette merkekategori.", variant: "destructive" }); return; }

    const partCatName = `${finalBrand} ${finalPartType}`;
    const partCatId = await ensureCategory(brandCatId, partCatName);
    if (!partCatId) { toast({ title: "Feil", description: "Kunne ikke opprette del-kategori.", variant: "destructive" }); return; }

    // Create the inventory item
    const { data: newItem, error } = await supabase.from("inventory").insert({
      name: finalName,
      price: parseFloat(price) || 0,
      quantity_in_stock: 0,
      category_id: partCatId,
      category: partCatName,
      supplier_id: supplierId || null,
      available_all_locations: true,
      min_quantity: parseInt(minQty) || 0,
      warehouse_type: 'parts',
    }).select().single();

    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
      return;
    }

    // Create stock if location selected
    if (hasLocation && newItem) {
      await supabase.from("inventory_stock").insert({
        inventory_id: newItem.id,
        location: selectedLocation!,
        quantity: parseInt(quantity) || 0,
      });
    }

    toast({ title: "Opprettet", description: `${finalName} lagt til i delelageret.` });
    setShowDialog(false);
    resetForm();
    // Force re-render to refresh data
    setSelectedCategoryId(partCatId);
  };

  const effectiveBrand = showCustomBrand ? customBrand : brand;
  const effectivePartType = showCustomPartType ? customPartType : partType;

  // Recompute generated name with effective values
  const effectiveGeneratedName = effectiveBrand && model && effectivePartType
    ? `${effectiveBrand} ${model} ${effectivePartType}`
    : "";

  return (
    <div className="flex gap-4 h-[calc(100vh-180px)]">
      <div className="w-64 shrink-0 border rounded-md p-3">
        <ScrollArea className="h-full">
          <CategoryTree
            selectedCategoryId={selectedCategoryId}
            onSelectCategory={(id, name) => {
              setSelectedCategoryId(id);
              setSelectedCategoryName(name);
            }}
            warehouseType="parts"
          />
        </ScrollArea>
      </div>
      <div className="flex-1 min-w-0 overflow-auto">
        <div className="mb-3 flex justify-end">
          <Button onClick={() => { resetForm(); setShowDialog(true); }} size="sm" className="gap-1">
            <Plus className="h-4 w-4" /> Ny del
          </Button>
        </div>
        <BulkInventoryEditor
          categoryId={selectedCategoryId}
          categoryName={selectedCategoryName}
          selectedLocation={selectedLocation}
          warehouseType="parts"
        />
      </div>

      {/* Add part dialog with step-based selection */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Legg til ny del</DialogTitle></DialogHeader>
          <div className="space-y-4">
            {/* Step 1: Unit type */}
            <div className="space-y-1">
              <Label>Enhet</Label>
              <Select value={unit} onValueChange={v => { setUnit(v); setBrand(""); setShowCustomBrand(false); }}>
                <SelectTrigger><SelectValue placeholder="Velg enhet..." /></SelectTrigger>
                <SelectContent>
                  {UNIT_TYPES.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {/* Step 2: Brand */}
            {unit && (
              <div className="space-y-1">
                <Label>Merke</Label>
                {showCustomBrand ? (
                  <div className="flex gap-2">
                    <Input
                      value={customBrand}
                      onChange={e => { setCustomBrand(e.target.value); setBrand(e.target.value); }}
                      placeholder="Skriv merkenavn..."
                      autoFocus
                    />
                    <Button variant="ghost" size="sm" onClick={() => { setShowCustomBrand(false); setCustomBrand(""); setBrand(""); }}>Avbryt</Button>
                  </div>
                ) : (
                  <Select value={brand} onValueChange={v => {
                    if (v === "__new__") { setShowCustomBrand(true); setBrand(""); }
                    else setBrand(v);
                  }}>
                    <SelectTrigger><SelectValue placeholder="Velg merke..." /></SelectTrigger>
                    <SelectContent>
                      {availableBrands.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                      <SelectItem value="__new__">+ Legg til nytt merke</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
            )}

            {/* Step 3: Part type */}
            {(brand || customBrand) && (
              <div className="space-y-1">
                <Label>Type del</Label>
                {showCustomPartType ? (
                  <div className="flex gap-2">
                    <Input
                      value={customPartType}
                      onChange={e => { setCustomPartType(e.target.value); setPartType(e.target.value); }}
                      placeholder="Skriv deltype..."
                      autoFocus
                    />
                    <Button variant="ghost" size="sm" onClick={() => { setShowCustomPartType(false); setCustomPartType(""); setPartType(""); }}>Avbryt</Button>
                  </div>
                ) : (
                  <Select value={partType} onValueChange={v => {
                    if (v === "__new__") { setShowCustomPartType(true); setPartType(""); }
                    else setPartType(v);
                  }}>
                    <SelectTrigger><SelectValue placeholder="Velg deltype..." /></SelectTrigger>
                    <SelectContent>
                      {PART_TYPES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                      <SelectItem value="__new__">+ Legg til ny deltype</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
            )}

            {/* Step 4: Model */}
            {(partType || customPartType) && (
              <div className="space-y-1">
                <Label>Modell</Label>
                <Input value={model} onChange={e => setModel(e.target.value)} placeholder="f.eks. iPhone 16 Pro Max" />
              </div>
            )}

            {/* Generated name preview */}
            {effectiveGeneratedName && (
              <div className="p-2 bg-muted rounded-md">
                <p className="text-sm text-muted-foreground">Produktnavn:</p>
                <p className="font-medium">{effectiveGeneratedName}</p>
              </div>
            )}

            {/* Price and quantity */}
            {effectiveGeneratedName && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Pris (kr)</Label>
                    <Input type="number" value={price} onChange={e => setPrice(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label>Antall{hasLocation ? ` (${selectedLocation})` : ""}</Label>
                    <Input type="number" value={quantity} onChange={e => setQuantity(e.target.value)} disabled={!hasLocation} />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label>Min. på lager</Label>
                  <Input type="number" value={minQty} onChange={e => setMinQty(e.target.value)} />
                </div>
                <SupplierSelect
                  value={supplierId}
                  onValueChange={setSupplierId}
                  suppliers={suppliers}
                  onSuppliersChange={fetchSuppliers}
                />
                <Button onClick={handleCreate} className="w-full">
                  Legg til del
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PartsInventoryTab;
