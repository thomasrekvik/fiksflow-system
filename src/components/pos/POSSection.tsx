import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Pencil, Plus, Trash2, X, Check, Copy, GripVertical } from "lucide-react";
import {
  SortableContext,
  verticalListSortingStrategy,
  horizontalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import POSButton from "./POSButton";
import {
  duplicateButton,
  duplicateTab,
  type PosSection as PosSectionType,
  type PosSectionTab,
  type PosButton as PosButtonType,
} from "@/hooks/use-pos-layout";

interface Props {
  section: PosSectionType;
  tabs: PosSectionTab[];
  getButtons: (tabId: string | null) => PosButtonType[];
  editMode: boolean;
  bulkMode?: boolean;
  selectedIds?: Set<string>;
  stockMap?: Record<string, number>;
  onAddToCart: (name: string, price: number, inventoryId?: string | null) => void;
  onEditSection: () => void;
  onDeleteSection: () => void;
  onDuplicateSection?: () => void;
  onEditButton: (button: PosButtonType) => void;
  onDeleteButton: (button: PosButtonType) => void;
  onAddButton: (tabId: string | null) => void;
  onTabsChanged: () => void;
  onToggleSelect?: (id: string) => void;
}

// Sortable wrapper for each tab pill
const SortableTab = ({
  tab, active, editMode, onActivate, onEditModels, onRename, onDelete, onDuplicate,
  editingTabId, editingTabTitle, setEditingTabTitle, setEditingTabId, onSaveTitle,
}: any) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `tab:${tab.id}`,
    disabled: !editMode || editingTabId === tab.id,
    data: { type: "tab", sectionId: tab.section_id },
  });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };
  return (
    <div ref={setNodeRef} style={style} className="flex items-center shrink-0">
      {editingTabId === tab.id ? (
        <div className="flex items-center gap-0.5">
          <Input
            value={editingTabTitle}
            onChange={(e: any) => setEditingTabTitle(e.target.value)}
            className="h-6 w-20 text-[11px] px-1.5"
            autoFocus
            onKeyDown={(e: any) => { if (e.key === "Enter") onSaveTitle(tab.id); }}
          />
          <button onClick={() => onSaveTitle(tab.id)} className="p-0.5 hover:bg-accent rounded">
            <Check className="h-3 w-3 text-primary" />
          </button>
          <button onClick={() => setEditingTabId(null)} className="p-0.5 hover:bg-accent rounded">
            <X className="h-3 w-3" />
          </button>
        </div>
      ) : (
        <button
          onClick={onActivate}
          className={`px-2 py-1 text-[11px] font-semibold rounded-t border-b-2 transition-colors ${
            active
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          } ${editMode ? "border-dashed" : ""}`}
        >
          {tab.title}
        </button>
      )}
      {editMode && editingTabId !== tab.id && (
        <div className="flex bg-accent/40 rounded ml-0.5 border border-border/60">
          <button
            {...attributes}
            {...listeners}
            className="p-1 hover:bg-accent rounded cursor-grab active:cursor-grabbing"
            title="Dra ark"
            onClick={e => e.stopPropagation()}
          >
            <GripVertical className="h-3 w-3" />
          </button>
          <button onClick={onRename} className="p-1 hover:bg-primary/15 text-primary rounded" title="Endre navn">
            <Pencil className="h-3 w-3" />
          </button>
          <button onClick={onEditModels} className="px-1 py-0.5 hover:bg-accent rounded text-[10px] font-bold" title="Modell-liste">
            M
          </button>
          <button onClick={onDuplicate} className="p-1 hover:bg-secondary rounded" title="Dupliser ark">
            <Copy className="h-3 w-3" />
          </button>
          <button onClick={onDelete} className="p-1 hover:bg-destructive/20 text-destructive rounded" title="Slett ark">
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
};

const POSSection = ({
  section, tabs, getButtons, editMode, bulkMode, selectedIds, stockMap,
  onAddToCart, onEditSection, onDeleteSection, onDuplicateSection,
  onEditButton, onDeleteButton, onAddButton, onTabsChanged, onToggleSelect,
}: Props) => {
  const { toast } = useToast();
  const [activeTabId, setActiveTabId] = useState<string | null>(tabs[0]?.id || null);
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [editingTabId, setEditingTabId] = useState<string | null>(null);
  const [editingTabTitle, setEditingTabTitle] = useState("");
  const [editingGroupKey, setEditingGroupKey] = useState<string | null>(null);
  const [editingGroupValue, setEditingGroupValue] = useState("");

  // Make the entire section sortable
  const sortable = useSortable({
    id: `section:${section.id}`,
    disabled: !editMode,
    data: { type: "section" },
  });
  const sectionStyle: React.CSSProperties = {
    transform: CSS.Transform.toString(sortable.transform),
    transition: sortable.transition,
    opacity: sortable.isDragging ? 0.4 : 1,
  };

  useEffect(() => {
    if (tabs.length > 0 && !tabs.find(t => t.id === activeTabId)) {
      setActiveTabId(tabs[0].id);
    }
    if (tabs.length === 0) setActiveTabId(null);
  }, [tabs, activeTabId]);

  useEffect(() => { setSelectedModel(""); }, [activeTabId]);

  const activeTab = tabs.find(t => t.id === activeTabId) || null;
  const modelOptions = activeTab?.model_options || section.model_options || [];
  const modelLabel = activeTab?.model_label || section.model_label || "Velg modell";
  const hasModelSelector = modelOptions.length > 0;
  const modelDisplay = selectedModel || "Velg modell";

  const buttons = tabs.length > 0 ? getButtons(activeTabId) : getButtons(null);

  const buildProductName = (btn: PosButtonType) => {
    if (!hasModelSelector || btn.model_placement === "none") return btn.product_name;
    if (btn.model_placement === "prefix") return `${modelDisplay} ${btn.product_name}`;
    if (btn.product_name.includes(" - ")) {
      const [base, rest] = btn.product_name.split(" - ");
      return `${base} ${modelDisplay} - ${rest}`;
    }
    return `${btn.product_name} ${modelDisplay}`;
  };

  const groupOrder: string[] = [];
  const groups: Record<string, PosButtonType[]> = {};
  for (const b of buttons) {
    const key = b.group_label || "_default";
    if (!groups[key]) { groups[key] = []; groupOrder.push(key); }
    groups[key].push(b);
  }

  const handleAddTab = async () => {
    const title = prompt("Navn på nytt ark (f.eks. iPhone, Samsung):");
    if (!title?.trim()) return;
    const { data, error } = await supabase
      .from("pos_section_tabs")
      .insert({ section_id: section.id, title: title.trim(), sort_order: tabs.length })
      .select()
      .single();
    if (error) { toast({ title: "Feil", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Ark opprettet" });
    onTabsChanged();
    if (data) setActiveTabId(data.id);
  };

  const handleSaveTabTitle = async (tabId: string) => {
    if (!editingTabTitle.trim()) return;
    const { error } = await supabase.from("pos_section_tabs").update({ title: editingTabTitle.trim() }).eq("id", tabId);
    if (error) { toast({ title: "Feil", description: error.message, variant: "destructive" }); return; }
    setEditingTabId(null);
    onTabsChanged();
  };

  const handleDeleteTab = async (tab: PosSectionTab) => {
    if (!confirm(`Slette arket "${tab.title}" og alle knapper i det?`)) return;
    const { error } = await supabase.from("pos_section_tabs").delete().eq("id", tab.id);
    if (error) { toast({ title: "Feil", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Ark slettet" });
    onTabsChanged();
  };

  const handleDuplicateTab = async (tab: PosSectionTab) => {
    const buttonsForTab = getButtons(tab.id);
    const { error } = await duplicateTab(tab, buttonsForTab);
    if (error) { toast({ title: "Feil", description: error.message, variant: "destructive" }); return; }
    toast({ title: `Ark duplisert (${buttonsForTab.length} knapper)` });
    onTabsChanged();
  };

  const handleEditTabModels = async (tab: PosSectionTab) => {
    const current = (tab.model_options || []).join("\n");
    const next = prompt(`Modeller for arket "${tab.title}" (én per linje, tøm for å fjerne modell-velger):`, current);
    if (next === null) return;
    const list = next.split("\n").map(s => s.trim()).filter(Boolean);
    const { error } = await supabase.from("pos_section_tabs").update({ model_options: list.length ? list : null }).eq("id", tab.id);
    if (error) { toast({ title: "Feil", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Modeller oppdatert" });
    onTabsChanged();
  };

  const handleDuplicateButton = async (btn: PosButtonType) => {
    const { error } = await duplicateButton(btn);
    if (error) { toast({ title: "Feil", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Knapp duplisert" });
    onTabsChanged();
  };

  // Bytt sort_order mellom to knapper i samme gruppe (venstre/høyre)
  const handleMoveButtonHorizontal = async (btn: PosButtonType, direction: -1 | 1) => {
    const groupKey = btn.group_label || "_default";
    const groupBtns = groups[groupKey] || [];
    const idx = groupBtns.findIndex(b => b.id === btn.id);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= groupBtns.length) return;
    const other = groupBtns[targetIdx];
    await Promise.all([
      supabase.from("pos_buttons").update({ sort_order: other.sort_order }).eq("id", btn.id),
      supabase.from("pos_buttons").update({ sort_order: btn.sort_order }).eq("id", other.id),
    ]);
    onTabsChanged();
  };

  // Lagre nytt gruppeoverskrift på alle knapper i gruppen
  const handleSaveGroupLabel = async (oldLabel: string) => {
    const newLabel = editingGroupValue.trim();
    if (!newLabel || newLabel === oldLabel) {
      setEditingGroupKey(null);
      return;
    }
    const groupBtns = buttons.filter(b => (b.group_label || "_default") === oldLabel);
    const ids = groupBtns.map(b => b.id);
    if (ids.length === 0) { setEditingGroupKey(null); return; }
    const { error } = await supabase.from("pos_buttons").update({ group_label: newLabel }).in("id", ids);
    if (error) { toast({ title: "Feil", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Gruppeoverskrift oppdatert" });
    setEditingGroupKey(null);
    onTabsChanged();
  };

  // Dra hele gruppen oppover/nedover ved å justere sort_order på alle knapper i gruppen
  const handleMoveGroup = async (groupKey: string, direction: -1 | 1) => {
    if (groupOrder.length < 2) return;
    const idx = groupOrder.indexOf(groupKey);
    const newIdx = idx + direction;
    if (newIdx < 0 || newIdx >= groupOrder.length) return;
    const newOrder = [...groupOrder];
    newOrder.splice(idx, 1);
    newOrder.splice(newIdx, 0, groupKey);
    // Tildel nye sort_order-verdier basert på rekkefølgen i newOrder
    const flat: { id: string; sort: number }[] = [];
    let cursor = 0;
    for (const gKey of newOrder) {
      for (const b of groups[gKey]) {
        flat.push({ id: b.id, sort: cursor++ });
      }
    }
    await Promise.all(
      flat.map(({ id, sort }) =>
        Promise.resolve(supabase.from("pos_buttons").update({ sort_order: sort }).eq("id", id))
      )
    );
    onTabsChanged();
  };

  return (
    <div
      ref={sortable.setNodeRef}
      style={sectionStyle}
      className={`min-w-0 rounded-lg border bg-card p-2 md:p-3 overflow-hidden md:overflow-auto ${editMode ? "ring-1 ring-primary/30" : ""}`}
    >
      <div className={`flex items-center justify-between mb-2 gap-1 ${editMode ? "bg-primary/5 -mx-1 -mt-1 px-1 pt-1 pb-1 rounded-t" : ""}`}>
        {editMode && (
          <button
            {...sortable.attributes}
            {...sortable.listeners}
            className="p-1.5 rounded hover:bg-accent cursor-grab active:cursor-grabbing border border-border bg-background"
            title="Dra seksjon"
          >
            <GripVertical className="h-3.5 w-3.5" />
          </button>
        )}
        <h2 className="text-xs md:text-sm font-bold uppercase tracking-widest text-center text-foreground flex-1">
          {section.title}
        </h2>
        {editMode && (
          <div className="flex gap-0.5 bg-background rounded border border-border">
            {onDuplicateSection && (
              <button onClick={onDuplicateSection} className="p-1.5 rounded hover:bg-secondary" title="Dupliser seksjon">
                <Copy className="h-3.5 w-3.5" />
              </button>
            )}
            <button onClick={onEditSection} className="p-1.5 rounded hover:bg-primary/15 text-primary" title="Rediger seksjon">
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button onClick={onDeleteSection} className="p-1.5 rounded hover:bg-destructive/20 text-destructive" title="Slett seksjon">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {(tabs.length > 0 || editMode) && (
        <div className="flex items-center gap-1 mb-2 border-b -mx-1 px-1 pb-1 overflow-x-auto">
          <SortableContext items={tabs.map(t => `tab:${t.id}`)} strategy={horizontalListSortingStrategy}>
            {tabs.map(tab => (
              <SortableTab
                key={tab.id}
                tab={tab}
                active={activeTabId === tab.id}
                editMode={editMode}
                editingTabId={editingTabId}
                editingTabTitle={editingTabTitle}
                setEditingTabTitle={setEditingTabTitle}
                setEditingTabId={setEditingTabId}
                onSaveTitle={handleSaveTabTitle}
                onActivate={() => setActiveTabId(tab.id)}
                onRename={() => { setEditingTabId(tab.id); setEditingTabTitle(tab.title); }}
                onEditModels={() => handleEditTabModels(tab)}
                onDuplicate={() => handleDuplicateTab(tab)}
                onDelete={() => handleDeleteTab(tab)}
              />
            ))}
          </SortableContext>
          {editMode && (
            <button onClick={handleAddTab} className="px-1.5 py-1 text-[11px] rounded hover:bg-accent text-muted-foreground shrink-0" title="Nytt ark">
              <Plus className="h-3 w-3" />
            </button>
          )}
        </div>
      )}

      {hasModelSelector && (
        <Select value={selectedModel} onValueChange={setSelectedModel}>
          <SelectTrigger className="w-full text-[11px] h-7 mb-2">
            <SelectValue placeholder={modelLabel} />
          </SelectTrigger>
          <SelectContent>
            {modelOptions.map(m => (
              <SelectItem key={m} value={m} className="text-xs">{m}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <SortableContext items={buttons.map(b => b.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-1.5" data-section-id={section.id} data-tab-id={activeTabId || ""}>
          {groupOrder.map(groupKey => {
            const groupButtons = groups[groupKey];
            const cols = groupButtons[0]?.group_cols || 1;
            return (
              <div key={groupKey} className="space-y-1">
                {groupKey !== "_default" && (
                  editMode && editingGroupKey === groupKey ? (
                    <div className="flex items-center gap-1 pt-1 px-1">
                      <Input
                        value={editingGroupValue}
                        onChange={e => setEditingGroupValue(e.target.value)}
                        autoFocus
                        onKeyDown={e => {
                          if (e.key === "Enter") handleSaveGroupLabel(groupKey);
                          if (e.key === "Escape") setEditingGroupKey(null);
                        }}
                        className="h-6 text-[11px] px-1.5"
                      />
                      <button onClick={() => handleSaveGroupLabel(groupKey)} className="p-0.5 hover:bg-accent rounded shrink-0" title="Lagre">
                        <Check className="h-3 w-3 text-primary" />
                      </button>
                      <button onClick={() => setEditingGroupKey(null)} className="p-0.5 hover:bg-accent rounded shrink-0" title="Avbryt">
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : editMode ? (
                    <div className="flex items-center gap-1 pt-1 px-1 group/header">
                      <button
                        onClick={() => handleMoveGroup(groupKey, -1)}
                        disabled={groupOrder.indexOf(groupKey) === 0}
                        className="p-0.5 rounded hover:bg-accent disabled:opacity-30 shrink-0"
                        title="Flytt gruppe opp"
                      >
                        <GripVertical className="h-3 w-3 rotate-90" />
                      </button>
                      <button
                        onClick={() => { setEditingGroupKey(groupKey); setEditingGroupValue(groupKey); }}
                        className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider text-center flex-1 hover:text-primary hover:bg-accent/50 rounded px-1 py-0.5 cursor-pointer transition-colors"
                        title="Klikk for å endre overskrift"
                      >
                        {groupKey}
                        <Pencil className="h-2.5 w-2.5 inline ml-1 opacity-50 group-hover/header:opacity-100" />
                      </button>
                      <button
                        onClick={() => handleMoveGroup(groupKey, 1)}
                        disabled={groupOrder.indexOf(groupKey) === groupOrder.length - 1}
                        className="p-0.5 rounded hover:bg-accent disabled:opacity-30 shrink-0"
                        title="Flytt gruppe ned"
                      >
                        <GripVertical className="h-3 w-3 -rotate-90" />
                      </button>
                    </div>
                  ) : (
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider text-center pt-1">
                      {groupKey}
                    </p>
                  )
                )}
                <div className={cols === 2 ? "grid grid-cols-2 gap-1" : "space-y-1"}>
                  {groupButtons.map((btn, btnIdx) => (
                    <POSButton
                      key={btn.id}
                      button={btn}
                      editMode={editMode}
                      bulkMode={bulkMode}
                      selected={selectedIds?.has(btn.id)}
                      stock={btn.inventory_id ? stockMap?.[btn.inventory_id] : undefined}
                      onClick={() => onAddToCart(buildProductName(btn), Number(btn.price), btn.inventory_id)}
                      onEdit={() => onEditButton(btn)}
                      onDelete={() => onDeleteButton(btn)}
                      onDuplicate={() => handleDuplicateButton(btn)}
                      onToggleSelect={() => onToggleSelect?.(btn.id)}
                      onMoveHorizontal={groupButtons.length > 1 ? (dir) => handleMoveButtonHorizontal(btn, dir) : undefined}
                      canMoveLeft={btnIdx > 0}
                      canMoveRight={btnIdx < groupButtons.length - 1}
                    />
                  ))}
                </div>
              </div>
            );
          })}
          {buttons.length === 0 && !editMode && (
            <p className="text-xs text-muted-foreground text-center mt-8">Tom seksjon</p>
          )}
        </div>
      </SortableContext>

      {editMode && (
        <Button
          variant="outline"
          size="sm"
          className="w-full mt-2 h-8 text-xs border-dashed border-primary/50 text-primary hover:bg-primary/10"
          onClick={() => onAddButton(activeTabId)}
        >
          <Plus className="h-3.5 w-3.5 mr-1" /> Legg til knapp{tabs.length > 0 && activeTab ? ` i ${activeTab.title}` : ""}
        </Button>
      )}
    </div>
  );
};

export default POSSection;
