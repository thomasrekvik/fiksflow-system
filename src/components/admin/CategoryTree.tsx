import { useState, useEffect, useCallback } from "react";
import { ChevronRight, ChevronDown, FolderPlus, Trash2, Folder } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { CATEGORY_ICONS, getCategoryIcon } from "./CategoryIcon";

type Category = {
  id: string;
  name: string;
  parent_id: string | null;
  icon: string | null;
  children: Category[];
};

interface CategoryTreeProps {
  selectedCategoryId: string | null;
  onSelectCategory: (id: string | null, name: string | null) => void;
  warehouseType?: 'parts' | 'accessories';
}

const CategoryTree = ({ selectedCategoryId, onSelectCategory, warehouseType }: CategoryTreeProps) => {
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [addingTo, setAddingTo] = useState<string | null | "root">(null);
  const [newName, setNewName] = useState("");
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null | "root">(null);
  const [allCategories, setAllCategories] = useState<{ id: string; parent_id: string | null }[]>([]);

  const fetchCategories = useCallback(async () => {
    const { data } = await supabase.from("product_categories").select("*").order("name");
    if (data) {
      // Show all categories — including empty ones — so users can create/organize
      // categories before adding products to them.
      const filtered = data;
      const map = new Map<string | null, Category[]>();
      filtered.forEach(c => {
        const parent = c.parent_id || null;
        if (!map.has(parent)) map.set(parent, []);
        map.get(parent)!.push({ id: c.id, name: c.name, parent_id: c.parent_id, icon: (c as any).icon ?? null, children: [] });
      });
      const buildTree = (parentId: string | null): Category[] => {
        const children = map.get(parentId) || [];
        return children.map(c => ({ ...c, children: buildTree(c.id) }));
      };
      setCategories(buildTree(null));
      setAllCategories(data.map(c => ({ id: c.id, parent_id: c.parent_id })));
    }
  }, [warehouseType]);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const toggleExpand = (id: string) => {
    setExpanded(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleAdd = async (parentId: string | null) => {
    if (!newName.trim()) return;
    const { error } = await supabase.from("product_categories").insert({
      name: newName.trim(),
      parent_id: parentId,
    });
    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
    } else {
      if (parentId) setExpanded(prev => new Set(prev).add(parentId));
      toast({ title: "Kategori opprettet" });
    }
    setNewName("");
    setAddingTo(null);
    fetchCategories();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("product_categories").delete().eq("id", id);
    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
    } else {
      if (selectedCategoryId === id) onSelectCategory(null, null);
      fetchCategories();
    }
  };

  const handleSetIcon = async (id: string, icon: string) => {
    const { error } = await supabase
      .from("product_categories")
      .update({ icon } as any)
      .eq("id", id);
    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
    } else {
      fetchCategories();
    }
  };

  // Check if `targetId` is a descendant of `sourceId` (to prevent dropping a parent into its own child)
  const isDescendant = (sourceId: string, targetId: string): boolean => {
    const map = new Map(allCategories.map(c => [c.id, c.parent_id]));
    let current: string | null | undefined = targetId;
    while (current) {
      if (current === sourceId) return true;
      current = map.get(current);
    }
    return false;
  };

  const handleDrop = async (newParentId: string | null) => {
    const sourceId = draggingId;
    setDraggingId(null);
    setDragOverId(null);
    if (!sourceId) return;
    if (sourceId === newParentId) return;
    if (newParentId && isDescendant(sourceId, newParentId)) {
      toast({ title: "Ugyldig flytting", description: "Kan ikke flytte en kategori inn i sin egen underkategori.", variant: "destructive" });
      return;
    }
    const current = allCategories.find(c => c.id === sourceId);
    if (current && current.parent_id === newParentId) return;

    const { error } = await supabase
      .from("product_categories")
      .update({ parent_id: newParentId })
      .eq("id", sourceId);
    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
    } else {
      if (newParentId) setExpanded(prev => new Set(prev).add(newParentId));
      toast({ title: "Kategori flyttet" });
      fetchCategories();
    }
  };

  const renderNode = (cat: Category, depth: number) => {
    const isExpanded = expanded.has(cat.id);
    const isSelected = selectedCategoryId === cat.id;
    const hasChildren = cat.children.length > 0;
    const NodeIcon = getCategoryIcon(cat.icon);

    return (
      <div key={cat.id}>
        <div
          draggable
          onDragStart={(e) => { e.stopPropagation(); setDraggingId(cat.id); e.dataTransfer.effectAllowed = "move"; }}
          onDragEnd={() => { setDraggingId(null); setDragOverId(null); }}
          onDragOver={(e) => {
            if (!draggingId || draggingId === cat.id) return;
            e.preventDefault();
            e.dataTransfer.dropEffect = "move";
            setDragOverId(cat.id);
          }}
          onDragLeave={() => { if (dragOverId === cat.id) setDragOverId(null); }}
          onDrop={(e) => { e.preventDefault(); e.stopPropagation(); handleDrop(cat.id); }}
          className={cn(
            "flex items-center gap-1 py-1 px-2 rounded cursor-pointer text-sm group hover:bg-accent",
            isSelected && "bg-accent font-medium",
            dragOverId === cat.id && "ring-2 ring-primary bg-primary/10",
            draggingId === cat.id && "opacity-40"
          )}
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
        >
          <button
            onClick={() => hasChildren && toggleExpand(cat.id)}
            className="shrink-0 w-4 h-4 flex items-center justify-center"
          >
            {hasChildren ? (
              isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />
            ) : null}
          </button>
          <Popover>
            <PopoverTrigger asChild>
              <button
                onClick={(e) => e.stopPropagation()}
                className="shrink-0 p-0.5 rounded hover:bg-muted"
                title="Endre ikon"
              >
                <NodeIcon className="h-4 w-4 text-muted-foreground" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-2" align="start">
              <div className="text-xs font-semibold mb-2 px-1 text-muted-foreground">Velg ikon</div>
              <div className="grid grid-cols-8 gap-1 max-h-64 overflow-y-auto">
                {CATEGORY_ICONS.map(({ name, label, Icon }) => (
                  <button
                    key={name}
                    title={label}
                    onClick={(e) => { e.stopPropagation(); handleSetIcon(cat.id, name); }}
                    className={cn(
                      "h-7 w-7 flex items-center justify-center rounded hover:bg-accent",
                      cat.icon === name && "bg-accent ring-1 ring-primary"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>
          <span
            className="flex-1 truncate"
            onClick={() => onSelectCategory(cat.id, cat.name)}
          >
            {cat.name}
          </span>
          <div className="hidden group-hover:flex items-center gap-0.5">
            <button
              className="h-5 w-5 flex items-center justify-center rounded hover:bg-muted"
              onClick={(e) => { e.stopPropagation(); setAddingTo(cat.id); setNewName(""); }}
              title="Legg til underkategori"
            >
              <FolderPlus className="h-3 w-3" />
            </button>
            <button
              className="h-5 w-5 flex items-center justify-center rounded hover:bg-destructive/10"
              onClick={(e) => { e.stopPropagation(); handleDelete(cat.id); }}
              title="Slett kategori"
            >
              <Trash2 className="h-3 w-3 text-destructive" />
            </button>
          </div>
        </div>
        {addingTo === cat.id && (
          <div className="flex items-center gap-1 py-1" style={{ paddingLeft: `${(depth + 1) * 16 + 8}px` }}>
            <Input
              className="h-7 text-xs"
              placeholder="Kategori-navn..."
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleAdd(cat.id)}
              autoFocus
            />
            <Button size="sm" className="h-7 text-xs px-2" onClick={() => handleAdd(cat.id)}>OK</Button>
            <Button size="sm" variant="ghost" className="h-7 text-xs px-2" onClick={() => setAddingTo(null)}>×</Button>
          </div>
        )}
        {isExpanded && cat.children.map(child => renderNode(child, depth + 1))}
      </div>
    );
  };

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between px-2 pb-2">
        <span className="text-xs font-semibold uppercase text-muted-foreground">Kategorier</span>
        <button
          className="h-5 w-5 flex items-center justify-center rounded hover:bg-muted"
          onClick={() => { setAddingTo("root"); setNewName(""); }}
          title="Ny toppkategori"
        >
          <FolderPlus className="h-3.5 w-3.5" />
        </button>
      </div>

      <div
        className={cn(
          "flex items-center gap-1 py-1 px-2 rounded cursor-pointer text-sm hover:bg-accent",
          selectedCategoryId === null && "bg-accent font-medium",
          dragOverId === "root" && "ring-2 ring-primary bg-primary/10"
        )}
        onClick={() => onSelectCategory(null, null)}
        onDragOver={(e) => {
          if (!draggingId) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = "move";
          setDragOverId("root");
        }}
        onDragLeave={() => { if (dragOverId === "root") setDragOverId(null); }}
        onDrop={(e) => { e.preventDefault(); handleDrop(null); }}
      >
        <Folder className="h-4 w-4 shrink-0 text-muted-foreground" />
        <span>Alle produkter {draggingId && <span className="text-xs text-muted-foreground">(slipp her for toppnivå)</span>}</span>
      </div>

      {addingTo === "root" && (
        <div className="flex items-center gap-1 py-1 px-2">
          <Input
            className="h-7 text-xs"
            placeholder="Ny toppkategori..."
            value={newName}
            onChange={e => setNewName(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleAdd(null)}
            autoFocus
          />
          <Button size="sm" className="h-7 text-xs px-2" onClick={() => handleAdd(null)}>OK</Button>
          <Button size="sm" variant="ghost" className="h-7 text-xs px-2" onClick={() => setAddingTo(null)}>×</Button>
        </div>
      )}

      {categories.map(cat => renderNode(cat, 0))}
    </div>
  );
};

export default CategoryTree;
