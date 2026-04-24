import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { PosSection } from "@/hooks/use-pos-layout";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  section: PosSection | null;
  onSaved: () => void;
}

const POSSectionEditor = ({ open, onOpenChange, section, onSaved }: Props) => {
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [width, setWidth] = useState<"narrow" | "normal" | "wide">("normal");
  const [modelLabel, setModelLabel] = useState("");
  const [modelOptionsText, setModelOptionsText] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(section?.title || "");
    setWidth(section?.width || "normal");
    setModelLabel(section?.model_label || "");
    setModelOptionsText((section?.model_options || []).join("\n"));
  }, [open, section]);

  const handleSave = async () => {
    if (!title.trim()) {
      toast({ title: "Tittel kreves", variant: "destructive" });
      return;
    }
    setSaving(true);
    const modelList = modelOptionsText
      .split("\n")
      .map(s => s.trim())
      .filter(Boolean);
    const payload = {
      title: title.trim(),
      width,
      model_label: modelLabel.trim() || null,
      model_options: modelList.length ? modelList : null,
    };
    let error;
    if (section) {
      ({ error } = await supabase.from("pos_sections").update(payload).eq("id", section.id));
    } else {
      ({ error } = await supabase.from("pos_sections").insert({ ...payload, sort_order: 999 }));
    }
    setSaving(false);
    if (error) {
      toast({ title: "Feil ved lagring", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Seksjon lagret" });
    onSaved();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{section ? "Rediger seksjon" : "Ny seksjon"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label className="text-xs">Tittel</Label>
            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="f.eks. Deksler" />
          </div>
          <div>
            <Label className="text-xs">Bredde</Label>
            <Select value={width} onValueChange={v => setWidth(v as "narrow" | "normal" | "wide")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="narrow">Smal (1 kolonne)</SelectItem>
                <SelectItem value="normal">Normal (1 kolonne)</SelectItem>
                <SelectItem value="wide">Bred (2 kolonner)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="border-t pt-3 space-y-2">
            <p className="text-xs font-semibold">Modell-velger (valgfritt)</p>
            <p className="text-[10px] text-muted-foreground">
              Vises som dropdown øverst i seksjonen. Knapper med "Legg til modellnavn" satt vil få modellen
              flettet inn i produktnavnet (f.eks. "BRACKET deksel <strong>iPhone 14</strong> - BLÅ").
            </p>
            <div>
              <Label className="text-xs">Etikett (placeholder)</Label>
              <Input value={modelLabel} onChange={e => setModelLabel(e.target.value)} placeholder="f.eks. Velg iPhone-modell" />
            </div>
            <div>
              <Label className="text-xs">Modeller (én per linje)</Label>
              <Textarea
                value={modelOptionsText}
                onChange={e => setModelOptionsText(e.target.value)}
                placeholder={"iPhone 14\niPhone 15\niPhone 16"}
                rows={5}
                className="text-xs font-mono"
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Avbryt</Button>
          <Button onClick={handleSave} disabled={saving}>{saving ? "Lagrer..." : "Lagre"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default POSSectionEditor;
