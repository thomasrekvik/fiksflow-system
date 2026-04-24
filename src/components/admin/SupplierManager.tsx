import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export type Supplier = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  org_number: string | null;
};

interface SupplierSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  suppliers: Supplier[];
  onSuppliersChange: () => void;
}

const SupplierSelect = ({ value, onValueChange, suppliers, onSuppliersChange }: SupplierSelectProps) => {
  const { toast } = useToast();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", org_number: "" });

  const handleAdd = async () => {
    if (!form.name) {
      toast({ title: "Feil", description: "Navn er påkrevd.", variant: "destructive" });
      return;
    }
    const { data, error } = await supabase.from("suppliers").insert({
      name: form.name,
      email: form.email || null,
      phone: form.phone || null,
      address: form.address || null,
      org_number: form.org_number || null,
    }).select("id").single();

    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Lagt til", description: `${form.name} er lagt til.` });
      setShowAdd(false);
      setForm({ name: "", email: "", phone: "", address: "", org_number: "" });
      onSuppliersChange();
      if (data) onValueChange(data.id);
    }
  };

  return (
    <>
      <div className="flex items-end gap-2">
        <div className="flex-1 space-y-1">
          <Label className="text-xs">Leverandør</Label>
          <Select value={value} onValueChange={onValueChange}>
            <SelectTrigger>
              <SelectValue placeholder="Velg leverandør..." />
            </SelectTrigger>
            <SelectContent>
              {suppliers.map(s => (
                <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" size="icon" onClick={() => setShowAdd(true)} className="shrink-0">
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Ny leverandør</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Navn *</Label>
              <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Leverandørnavn" />
            </div>
            <div className="space-y-1">
              <Label>E-post</Label>
              <Input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="epost@leverandor.no" />
            </div>
            <div className="space-y-1">
              <Label>Telefon</Label>
              <Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="123 45 678" />
            </div>
            <div className="space-y-1">
              <Label>Adresse</Label>
              <Input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="Gateadresse" />
            </div>
            <div className="space-y-1">
              <Label>Org.nr</Label>
              <Input value={form.org_number} onChange={e => setForm(f => ({ ...f, org_number: e.target.value }))} placeholder="123 456 789" />
            </div>
            <Button onClick={handleAdd} className="w-full">Legg til leverandør</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SupplierSelect;
