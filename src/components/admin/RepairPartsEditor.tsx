import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type InventoryItem = {
  id: string;
  name: string;
  sku: string | null;
  price: number;
  warranty_days?: number | null;
  warranty_type?: string | null;
};

type RepairPart = {
  id: string;
  inventory_id: string;
  quantity: number;
  unit_price: number;
  inventory?: InventoryItem;
};

interface RepairPartsEditorProps {
  repairId: string;
  onTotalChange?: (total: number) => void;
}

const RepairPartsEditor = ({ repairId, onTotalChange }: RepairPartsEditorProps) => {
  const { toast } = useToast();
  const [parts, setParts] = useState<RepairPart[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [selectedItemId, setSelectedItemId] = useState("");
  const [quantity, setQuantity] = useState("1");

  useEffect(() => {
    fetchParts();
    fetchInventory();
  }, [repairId]);

  const fetchParts = async () => {
    const { data } = await supabase
      .from("repair_parts")
      .select("*, inventory(*)")
      .eq("repair_id", repairId);
    if (data) setParts(data as any);
  };

  const fetchInventory = async () => {
    const { data } = await supabase
      .from("inventory")
      .select("id, name, sku, price, warranty_days, warranty_type")
      .order("name");
    if (data) setInventory(data);
  };

  const handleAdd = async () => {
    if (!selectedItemId) return;
    const item = inventory.find(i => i.id === selectedItemId);
    if (!item) return;

    const { error } = await supabase.from("repair_parts").insert({
      repair_id: repairId,
      inventory_id: selectedItemId,
      quantity: parseInt(quantity) || 1,
      unit_price: item.price,
    });

    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
    } else {
      // Auto-fill warranty on the repair from the product if repair doesn't have one yet
      if (item.warranty_days || item.warranty_type) {
        const { data: rep } = await supabase
          .from("repairs")
          .select("warranty_days, warranty_type")
          .eq("id", repairId)
          .single();
        if (rep && !rep.warranty_days && !rep.warranty_type) {
          await supabase
            .from("repairs")
            .update({
              warranty_days: item.warranty_days ?? null,
              warranty_type: item.warranty_type ?? null,
            })
            .eq("id", repairId);
        }
      }
      setSelectedItemId("");
      setQuantity("1");
      fetchParts();
    }
  };

  const handleRemove = async (partId: string) => {
    await supabase.from("repair_parts").delete().eq("id", partId);
    fetchParts();
  };

  const total = parts.reduce((sum, p) => sum + p.unit_price * p.quantity, 0);

  useEffect(() => {
    onTotalChange?.(total);
  }, [total, onTotalChange]);

  return (
    <div className="space-y-3">
      <Label className="font-semibold">Deler brukt</Label>

      {parts.length > 0 && (
        <div className="space-y-2">
          {parts.map(part => (
            <div key={part.id} className="flex items-center justify-between bg-muted rounded-lg px-3 py-2 text-sm">
              <div>
                <span className="font-medium">{part.inventory?.name || "Ukjent"}</span>
                <span className="text-muted-foreground ml-2">
                  {part.quantity} × {part.unit_price} kr = {part.quantity * part.unit_price} kr
                </span>
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleRemove(part.id)}>
                <Trash2 className="h-3.5 w-3.5 text-destructive" />
              </Button>
            </div>
          ))}
          <p className="text-sm font-semibold text-right">Totalt deler: {total} kr</p>
        </div>
      )}

      <div className="flex items-end gap-2">
        <div className="flex-1 space-y-1">
          <Label className="text-xs">Legg til del</Label>
          <Select value={selectedItemId} onValueChange={setSelectedItemId}>
            <SelectTrigger>
              <SelectValue placeholder="Velg del..." />
            </SelectTrigger>
            <SelectContent>
              {inventory.map(item => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name} ({item.price} kr)
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="w-16 space-y-1">
          <Label className="text-xs">Ant.</Label>
          <Input type="number" min="1" value={quantity} onChange={e => setQuantity(e.target.value)} />
        </div>
        <Button size="icon" onClick={handleAdd} disabled={!selectedItemId} className="shrink-0">
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default RepairPartsEditor;
