import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import type { PosButton, PosSection, PosSectionTab } from "@/hooks/use-pos-layout";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sectionId: string | null;
  tabId?: string | null;
  button: PosButton | null;
  sections: PosSection[];
  tabs: PosSectionTab[];
  allButtons?: PosButton[];
  onSaved: () => void;
}

type InventoryOption = { id: string; name: string; price: number };

const PRESET_COLORS = [
  { name: "Ingen", value: "" },
  { name: "BLÅ", value: "#3B82F6" },
  { name: "LILLA", value: "#8B5CF6" },
  { name: "GRØNN", value: "#22C55E" },
  { name: "GRÅ", value: "#9CA3AF" },
  { name: "ORANGE", value: "#F97316" },
  { name: "SVART", value: "#1F2937" },
  { name: "RØD", value: "#EF4444" },
];

const POSButtonEditor = ({ open, onOpenChange, sectionId, tabId, button, sections, tabs, allButtons = [], onSaved }: Props) => {
  const { toast } = useToast();
  const [tab, setTab] = useState<"single" | "bulk">("single");
  const [label, setLabel] = useState("");
  const [productName, setProductName] = useState("");
  const [price, setPrice] = useState(0);
  const [color, setColor] = useState("");
  const [size, setSize] = useState<"small" | "medium" | "large">("medium");
  const [groupLabel, setGroupLabel] = useState("");
  const [groupCols, setGroupCols] = useState<1 | 2>(1);
  const [modelPlacement, setModelPlacement] = useState<"none" | "prefix" | "suffix">("none");
  const [inventoryId, setInventoryId] = useState<string>("");
  const [useInventoryPrice, setUseInventoryPrice] = useState(false);
  const [inventory, setInventory] = useState<InventoryOption[]>([]);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);

  // Move-to fields (only when editing)
  const [moveSectionId, setMoveSectionId] = useState<string>("");
  const [moveTabId, setMoveTabId] = useState<string>("__none__");

  // Bulk-mode state
  const [bulkPrefix, setBulkPrefix] = useState("");
  const [bulkPrice, setBulkPrice] = useState(199);
  const [bulkGroup, setBulkGroup] = useState("");
  const [bulkColors, setBulkColors] = useState<string[]>(["BLÅ","LILLA","GRØNN","GRÅ","ORANGE","SVART"]);

  useEffect(() => {
    if (!open) return;
    setTab("single");
    setLabel(button?.label || "");
    setProductName(button?.product_name || "");
    setPrice(button ? Number(button.price) : 0);
    setColor(button?.color || "");
    setSize(button?.size || "medium");
    setGroupLabel(button?.group_label || "");
    setGroupCols((button?.group_cols === 2 ? 2 : 1) as 1 | 2);
    setModelPlacement(button?.model_placement || "none");
    setInventoryId(button?.inventory_id || "");
    setUseInventoryPrice(!!button?.use_inventory_price);
    setMoveSectionId(button?.section_id || sectionId || "");
    setMoveTabId(button?.tab_id || "__none__");
    setSearch("");
    setBulkPrefix("");
    setBulkPrice(199);
    setBulkGroup("");
    setBulkColors(["BLÅ","LILLA","GRØNN","GRÅ","ORANGE","SVART"]);
    supabase.from("inventory").select("id, name, price").order("name").limit(500).then(({ data }) => {
      if (data) setInventory(data);
    });
  }, [open, button, sectionId]);

  const tabsForMoveSection = tabs.filter(t => t.section_id === moveSectionId);

  const handleSave = async () => {
    if (!label.trim() || !productName.trim()) {
      toast({ title: "Etikett og produktnavn kreves", variant: "destructive" });
      return;
    }
    setSaving(true);
    const payload: any = {
      label: label.trim(),
      product_name: productName.trim(),
      price,
      color: color || null,
      size,
      group_label: groupLabel.trim() || null,
      group_cols: groupCols,
      model_placement: modelPlacement,
      inventory_id: inventoryId || null,
      use_inventory_price: !!inventoryId && useInventoryPrice,
    };
    let error;
    if (button) {
      payload.section_id = moveSectionId || button.section_id;
      payload.tab_id = moveTabId === "__none__" ? null : moveTabId;
      ({ error } = await supabase.from("pos_buttons").update(payload).eq("id", button.id));
    } else {
      if (!sectionId) { setSaving(false); return; }
      ({ error } = await supabase.from("pos_buttons").insert({ ...payload, section_id: sectionId, tab_id: tabId || null, sort_order: 999 }));
    }
    setSaving(false);
    if (error) {
      toast({ title: "Feil ved lagring", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Knapp lagret" });
    onSaved();
    onOpenChange(false);
  };

  const handleBulkCreate = async () => {
    if (!sectionId || !bulkPrefix.trim() || bulkColors.length === 0) {
      toast({ title: "Trenger seksjon, prefiks og minst én farge", variant: "destructive" });
      return;
    }
    setSaving(true);
    const rows = bulkColors.map((cName, idx) => {
      const preset = PRESET_COLORS.find(p => p.name === cName);
      return {
        section_id: sectionId,
        tab_id: tabId || null,
        label: cName,
        product_name: `${bulkPrefix.trim()} - ${cName}`,
        price: bulkPrice,
        color: preset?.value || null,
        size: "medium",
        group_label: bulkGroup.trim() || null,
        group_cols: 2,
        model_placement: "suffix",
        sort_order: 1000 + idx,
      };
    });
    const { error } = await supabase.from("pos_buttons").insert(rows);
    setSaving(false);
    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: `${rows.length} knapper opprettet` });
    onSaved();
    onOpenChange(false);
  };

  const toggleBulkColor = (name: string) => {
    setBulkColors(prev => prev.includes(name) ? prev.filter(c => c !== name) : [...prev, name]);
  };

  const filteredInv = search.trim()
    ? inventory.filter(i => i.name.toLowerCase().includes(search.toLowerCase())).slice(0, 20)
    : inventory.slice(0, 20);

  const formProps = {
    label, setLabel, productName, setProductName, price, setPrice,
    color, setColor, size, setSize, groupLabel, setGroupLabel,
    groupCols, setGroupCols, modelPlacement, setModelPlacement,
    inventoryId, setInventoryId, useInventoryPrice, setUseInventoryPrice,
    search, setSearch, filteredInv,
    allButtons, currentSectionId: button?.section_id || sectionId, currentTabId: button?.tab_id ?? tabId ?? null,
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{button ? "Rediger knapp" : "Ny knapp"}</DialogTitle>
        </DialogHeader>

        {!button && (
          <Tabs value={tab} onValueChange={v => setTab(v as "single" | "bulk")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="single">Én knapp</TabsTrigger>
              <TabsTrigger value="bulk">Bulk: fargesett</TabsTrigger>
            </TabsList>
            <TabsContent value="bulk" className="space-y-3 mt-3">
              <p className="text-[11px] text-muted-foreground">
                Lager flere fargeknapper på én gang i en 2-kolonne grid. Perfekt for "BRACKET deksel" o.l.
              </p>
              <div>
                <Label className="text-xs">Produkt-prefiks</Label>
                <Input value={bulkPrefix} onChange={e => setBulkPrefix(e.target.value)} placeholder="f.eks. BRACKET deksel" />
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Resultat: "{bulkPrefix || "PREFIKS"} - BLÅ", "{bulkPrefix || "PREFIKS"} - LILLA", ...
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs">Pris (kr)</Label>
                  <Input type="number" value={bulkPrice} onChange={e => setBulkPrice(Number(e.target.value))} />
                </div>
                <div>
                  <Label className="text-xs">Gruppe-overskrift</Label>
                  <Input value={bulkGroup} onChange={e => setBulkGroup(e.target.value)} placeholder="f.eks. Bracket 199,-" />
                </div>
              </div>
              <div>
                <Label className="text-xs">Farger (klikk for å velge)</Label>
                <div className="grid grid-cols-4 gap-1 mt-1">
                  {PRESET_COLORS.filter(c => c.value).map(c => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => toggleBulkColor(c.name)}
                      className={`text-[10px] py-1.5 rounded border ${bulkColors.includes(c.name) ? "ring-2 ring-primary" : "opacity-50"}`}
                      style={{ borderLeftWidth: 4, borderLeftColor: c.value }}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => onOpenChange(false)}>Avbryt</Button>
                <Button onClick={handleBulkCreate} disabled={saving}>
                  {saving ? "Lager..." : `Opprett ${bulkColors.length} knapper`}
                </Button>
              </DialogFooter>
            </TabsContent>

            <TabsContent value="single" className="space-y-3 mt-3">
              <SingleButtonForm {...formProps} />
              <DialogFooter>
                <Button variant="outline" onClick={() => onOpenChange(false)}>Avbryt</Button>
                <Button onClick={handleSave} disabled={saving}>{saving ? "Lagrer..." : "Lagre"}</Button>
              </DialogFooter>
            </TabsContent>
          </Tabs>
        )}

        {button && (
          <>
            <SingleButtonForm {...formProps} />

            <div className="border-t pt-3 space-y-2 bg-muted/30 -mx-6 px-6 py-3 mt-2">
              <p className="text-xs font-semibold flex items-center gap-1.5">
                <span className="inline-block w-1 h-3 bg-primary rounded-full" />
                Flytt knappen til en annen seksjon eller ark
              </p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs">Seksjon</Label>
                  <Select value={moveSectionId} onValueChange={(v) => { setMoveSectionId(v); setMoveTabId("__none__"); }}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {sections.map(s => (
                        <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs">Ark</Label>
                  <Select value={moveTabId} onValueChange={setMoveTabId}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">— (rot, ingen ark)</SelectItem>
                      {tabsForMoveSection.map(t => (
                        <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>Avbryt</Button>
              <Button onClick={handleSave} disabled={saving}>{saving ? "Lagrer..." : "Lagre"}</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

const SingleButtonForm = ({
  label, setLabel, productName, setProductName, price, setPrice,
  color, setColor, size, setSize, groupLabel, setGroupLabel,
  groupCols, setGroupCols, modelPlacement, setModelPlacement,
  inventoryId, setInventoryId, useInventoryPrice, setUseInventoryPrice,
  search, setSearch, filteredInv,
  allButtons, currentSectionId, currentTabId,
}: any) => {
  // Collect existing group labels (with counts + a sample section title) so the user can pick instead of retyping.
  const groupOptions = (() => {
    const map = new Map<string, { count: number; sample: string; inSameTab: boolean }>();
    for (const b of (allButtons || []) as PosButton[]) {
      const g = (b.group_label || "").trim();
      if (!g) continue;
      const existing = map.get(g);
      const sameTab = b.section_id === currentSectionId && (b.tab_id ?? null) === (currentTabId ?? null);
      if (existing) {
        existing.count++;
        if (sameTab) existing.inSameTab = true;
      } else {
        map.set(g, { count: 1, sample: b.product_name || "", inSameTab: sameTab });
      }
    }
    return Array.from(map.entries())
      .map(([name, info]) => ({ name, ...info }))
      .sort((a, b) => Number(b.inSameTab) - Number(a.inSameTab) || b.count - a.count);
  })();

  // Track whether user is creating a new group (custom text) vs picking existing.
  const isCustom = groupLabel !== "" && !groupOptions.some(g => g.name === groupLabel);
  const [creatingNew, setCreatingNew] = useState<boolean>(isCustom);

  const NEW_VALUE = "__new__";
  const NONE_VALUE = "__none__";
  const selectValue = creatingNew ? NEW_VALUE : (groupLabel || NONE_VALUE);

  const handleGroupChange = (v: string) => {
    if (v === NEW_VALUE) {
      setCreatingNew(true);
      setGroupLabel("");
    } else if (v === NONE_VALUE) {
      setCreatingNew(false);
      setGroupLabel("");
    } else {
      setCreatingNew(false);
      setGroupLabel(v);
    }
  };

  return (
  <div className="space-y-3">
    <div>
      <Label className="text-xs">Etikett (vises på knappen)</Label>
      <Input value={label} onChange={e => setLabel(e.target.value)} placeholder="f.eks. BLÅ" />
    </div>
    <div>
      <Label className="text-xs">Produktnavn (i kurv / kvittering)</Label>
      <Input value={productName} onChange={e => setProductName(e.target.value)} placeholder="f.eks. BRACKET deksel - BLÅ" />
    </div>
    <div className="grid grid-cols-2 gap-2">
      <div>
        <Label className="text-xs">Pris (kr)</Label>
        <Input type="number" value={price} onChange={e => setPrice(Number(e.target.value))} disabled={useInventoryPrice && !!inventoryId} />
      </div>
      <div>
        <Label className="text-xs">Knappestørrelse</Label>
        <Select value={size} onValueChange={v => setSize(v as any)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="small">Liten</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="large">Stor</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
    <div>
      <Label className="text-xs">Farge-markør</Label>
      <div className="grid grid-cols-4 gap-1 mt-1">
        {PRESET_COLORS.map(c => (
          <button
            key={c.value || "none"}
            type="button"
            onClick={() => setColor(c.value)}
            className={`text-[10px] py-1.5 rounded border ${color === c.value ? "ring-2 ring-primary" : ""}`}
            style={c.value ? { borderLeftWidth: 4, borderLeftColor: c.value } : {}}
          >
            {c.name}
          </button>
        ))}
      </div>
    </div>
    <div className="grid grid-cols-2 gap-2">
      <div>
        <Label className="text-xs">Gruppe-overskrift</Label>
        <Select value={selectValue} onValueChange={handleGroupChange}>
          <SelectTrigger><SelectValue placeholder="Velg eller opprett..." /></SelectTrigger>
          <SelectContent className="max-h-72">
            <SelectItem value={NONE_VALUE}>— Ingen gruppe —</SelectItem>
            {groupOptions.length > 0 && (
              <div className="px-2 py-1 text-[10px] text-muted-foreground uppercase tracking-wide border-b">
                Eksisterende grupper
              </div>
            )}
            {groupOptions.map(g => (
              <SelectItem key={g.name} value={g.name}>
                <span className="font-medium">{g.name}</span>
                <span className="text-muted-foreground ml-1">
                  ({g.count} knapp{g.count === 1 ? "" : "er"}{g.inSameTab ? " — i dette arket" : ""})
                </span>
              </SelectItem>
            ))}
            <div className="border-t mt-1" />
            <SelectItem value={NEW_VALUE}>
              <span className="text-primary font-semibold">✚ Opprett ny gruppe</span>
            </SelectItem>
          </SelectContent>
        </Select>
        {creatingNew && (
          <Input
            autoFocus
            className="mt-1.5 h-8 text-xs"
            value={groupLabel}
            onChange={e => setGroupLabel(e.target.value)}
            placeholder="Navn på ny gruppe (f.eks. Apple iPhone 15)"
          />
        )}
      </div>
      <div>
        <Label className="text-xs">Kolonner i gruppe</Label>
        <Select value={String(groupCols)} onValueChange={v => setGroupCols(Number(v) as 1 | 2)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="1">1 kolonne (full bredde)</SelectItem>
            <SelectItem value="2">2 kolonner (smale)</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
    <div>
      <Label className="text-xs">Modellnavn-plassering (kun hvis seksjonen har modell-velger)</Label>
      <Select value={modelPlacement} onValueChange={v => setModelPlacement(v as any)}>
        <SelectTrigger><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="none">Ingen — bruk produktnavn som det er</SelectItem>
          <SelectItem value="prefix">Foran produktnavn</SelectItem>
          <SelectItem value="suffix">Inni / etter produktnavn</SelectItem>
        </SelectContent>
      </Select>
    </div>
    <div>
      <Label className="text-xs">Link til lager-produkt (valgfritt — trekker fra lager)</Label>
      <Input placeholder="Søk produkt..." value={search} onChange={e => setSearch(e.target.value)} className="mb-1" />
      <div className="border rounded max-h-32 overflow-y-auto">
        <button
          type="button"
          onClick={() => setInventoryId("")}
          className={`w-full text-left px-2 py-1 text-xs hover:bg-accent ${!inventoryId ? "bg-accent" : ""}`}
        >
          Ingen link
        </button>
        {filteredInv.map((i: InventoryOption) => (
          <button
            key={i.id}
            type="button"
            onClick={() => setInventoryId(i.id)}
            className={`w-full text-left px-2 py-1 text-xs hover:bg-accent ${inventoryId === i.id ? "bg-accent" : ""}`}
          >
            {i.name} <span className="text-muted-foreground">— kr {i.price}</span>
          </button>
        ))}
      </div>
      {inventoryId && (
        <div className="flex items-center gap-2 mt-2 p-2 rounded bg-muted/50">
          <Checkbox
            id="use-inv-price"
            checked={useInventoryPrice}
            onCheckedChange={(v) => setUseInventoryPrice(!!v)}
          />
          <Label htmlFor="use-inv-price" className="text-xs cursor-pointer">
            Bruk pris fra lager-produkt (oppdateres automatisk)
          </Label>
        </div>
      )}
    </div>
  </div>
);
};

export default POSButtonEditor;
