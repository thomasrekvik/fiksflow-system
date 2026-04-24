import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Frown, Plus, Check, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { CartItem } from "./POSCart";

interface Props {
  item: CartItem;
  selectedLocation?: string;
  onSaved: () => void;
  onClose: () => void;
}

type Reason = { id: string; label: string };

const LostCustomerMenu = ({ item, selectedLocation, onSaved, onClose }: Props) => {
  const { toast } = useToast();
  const [reasons, setReasons] = useState<Reason[]>([]);
  const [adding, setAdding] = useState(false);
  const [newReason, setNewReason] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchReasons(); }, []);

  const fetchReasons = async () => {
    const { data } = await supabase
      .from("lost_customer_reasons")
      .select("id, label")
      .order("sort_order", { ascending: true });
    if (data) setReasons(data as Reason[]);
  };

  const saveReason = async (label: string) => {
    setSaving(true);
    const { data: { session } } = await supabase.auth.getSession();
    const { error } = await supabase.from("lost_customers").insert({
      product_name: item.name,
      inventory_id: item.inventoryId || null,
      list_price: item.price,
      reason: label,
      location: selectedLocation || null,
      registered_by: session?.user.id || null,
      registered_by_email: session?.user.email || null,
    });
    setSaving(false);
    if (error) {
      toast({ title: "Kunne ikke lagre", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Mistet kunde registrert", description: `${item.name} — ${label}` });
    onSaved();
  };

  const addNewReason = async () => {
    const label = newReason.trim();
    if (!label) return;
    const maxOrder = reasons.length;
    const { data, error } = await supabase
      .from("lost_customer_reasons")
      .insert({ label, sort_order: maxOrder + 1 })
      .select()
      .single();
    if (error) {
      toast({ title: "Kunne ikke legge til", description: error.message, variant: "destructive" });
      return;
    }
    setReasons(prev => [...prev, data as Reason]);
    setNewReason("");
    setAdding(false);
    // Auto-bruk den nye årsaken
    await saveReason(label);
  };

  return (
    <div className="mt-1 p-2 rounded-md border border-warning/30 bg-warning/5 space-y-1">
      <div className="flex items-center justify-between text-[10px] uppercase tracking-wide text-warning font-semibold mb-1">
        <span className="flex items-center gap-1"><Frown className="h-3 w-3" /> Hvorfor sa kunden nei?</span>
        <button onClick={onClose} className="hover:text-foreground">
          <X className="h-3 w-3" />
        </button>
      </div>
      {reasons.map(r => (
        <button
          key={r.id}
          disabled={saving}
          onClick={() => saveReason(r.label)}
          className="w-full text-left text-xs px-2 py-1.5 rounded hover:bg-background transition-colors disabled:opacity-50"
        >
          {r.label}
        </button>
      ))}
      {!adding ? (
        <button
          onClick={() => setAdding(true)}
          className="w-full text-left text-xs px-2 py-1.5 rounded text-muted-foreground hover:bg-background hover:text-foreground transition-colors flex items-center gap-1"
        >
          <Plus className="h-3 w-3" /> Legg til ny grunn
        </button>
      ) : (
        <div className="flex items-center gap-1 px-1">
          <Input
            autoFocus
            value={newReason}
            onChange={e => setNewReason(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addNewReason()}
            placeholder="Skriv ny grunn..."
            className="h-7 text-xs"
          />
          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={addNewReason}>
            <Check className="h-3 w-3" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default LostCustomerMenu;
