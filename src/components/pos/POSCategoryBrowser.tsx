import { useEffect, useMemo, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, Home, ArrowLeft, Package, Loader2, Palette } from "lucide-react";
import { cn } from "@/lib/utils";
import { getCurrencySymbol } from "@/lib/formatHelpers";
import { useCompany } from "@/hooks/use-company";
import { getCategoryIcon } from "@/components/admin/CategoryIcon";

type Category = {
  id: string;
  name: string;
  parent_id: string | null;
  icon?: string | null;
};

type Product = {
  id: string;
  name: string;
  price: number;
  category_id: string | null;
  quantity_in_stock: number;
  warehouse_type: string;
};

interface Props {
  onAddToCart: (name: string, price: number, inventoryId: string) => void;
  selectedLocation?: string;
}

// Standard color palette for cases / accessories
const CASE_COLORS: { name: string; hex: string; aliases: string[] }[] = [
  { name: "Sort",        hex: "#1a1a1a", aliases: ["sort", "svart", "black"] },
  { name: "Hvit",        hex: "#f5f5f5", aliases: ["hvit", "white"] },
  { name: "Klar",        hex: "#e0e7ff", aliases: ["klar", "transparent", "clear"] },
  { name: "Rød",         hex: "#dc2626", aliases: ["rød", "rod", "red"] },
  { name: "Vinrød",      hex: "#7f1d1d", aliases: ["vinrød", "vinrod", "burgunder", "wine", "burgundy", "maroon"] },
  { name: "Koral",       hex: "#fb7185", aliases: ["koral", "coral"] },
  { name: "Blå",         hex: "#2563eb", aliases: ["blå", "bla", "blue", "navy"] },
  { name: "Marineblå",   hex: "#1e3a8a", aliases: ["marineblå", "marineblå", "marine", "mørkeblå", "morkeblå", "morkebla", "darkblue", "midnight"] },
  { name: "Babyblå",     hex: "#7dd3fc", aliases: ["babyblå", "babyblå", "lyseblå", "lyseblå", "lysebla", "lightblue", "skyblue", "himmelblå", "himmelbla"] },
  { name: "Turkis",      hex: "#14b8a6", aliases: ["turkis", "turquoise", "teal"] },
  { name: "Mintgrønn",   hex: "#86efac", aliases: ["mint", "mintgrønn", "mintgronn"] },
  { name: "Grønn",       hex: "#16a34a", aliases: ["grønn", "gronn", "green"] },
  { name: "Mørkegrønn",  hex: "#14532d", aliases: ["mørkegrønn", "morkegronn", "darkgreen", "olivengrønn", "olivengronn", "oliven", "olive", "skoggrønn"] },
  { name: "Rosa",        hex: "#ec4899", aliases: ["rosa", "pink"] },
  { name: "Lyserosa",    hex: "#fbcfe8", aliases: ["lyserosa", "lightpink", "babyrosa"] },
  { name: "Magenta",     hex: "#d946ef", aliases: ["magenta", "fuchsia", "fuksia"] },
  { name: "Lilla",       hex: "#9333ea", aliases: ["lilla", "purple", "violet"] },
  { name: "Lavendel",    hex: "#c4b5fd", aliases: ["lavendel", "lavender"] },
  { name: "Gul",         hex: "#facc15", aliases: ["gul", "yellow"] },
  { name: "Oransje",     hex: "#f97316", aliases: ["oransje", "orange"] },
  { name: "Fersken",     hex: "#fdba74", aliases: ["fersken", "peach", "ferskenrosa", "apricot"] },
  { name: "Beige",       hex: "#e7d3b1", aliases: ["beige", "krem", "kremhvit", "cream", "ivory", "sand"] },
  { name: "Grå",         hex: "#6b7280", aliases: ["grå", "gra", "gray", "grey"] },
  { name: "Mørkegrå",    hex: "#374151", aliases: ["mørkegrå", "morkegra", "darkgray", "darkgrey", "antrasitt", "graphite"] },
  { name: "Brun",        hex: "#92400e", aliases: ["brun", "brown"] },
  { name: "Gull",        hex: "#d4af37", aliases: ["gull", "gold"] },
  { name: "Rosegull",    hex: "#e8b7a3", aliases: ["rosegull", "rosegold", "rosé", "rose"] },
  { name: "Sølv",        hex: "#c0c0c0", aliases: ["sølv", "solv", "silver"] },
  { name: "Titanium",    hex: "#7d8590", aliases: ["titanium", "titan", "naturtitan", "naturaltitanium"] },
  { name: "Holografisk", hex: "#a5f3fc", aliases: ["holografisk", "holo", "holographic", "regnbue", "rainbow"] },
];

// Detect color in product name. Returns matching CASE_COLORS entry or null.
function detectColor(name: string): typeof CASE_COLORS[number] | null {
  const lower = name.toLowerCase();
  for (const c of CASE_COLORS) {
    for (const alias of c.aliases) {
      // Custom unicode-aware boundary: \b in JS regex is ASCII-only and breaks
      // around Norwegian chars like å/ø/æ. We require the alias to be surrounded
      // by start/end of string or any non-letter char.
      const re = new RegExp(
        `(^|[^\\p{L}])${alias}($|[^\\p{L}])`,
        "iu"
      );
      if (re.test(lower)) return c;
    }
  }
  return null;
}

// Detect base model from "iPhone 13 Pro Max" → "iPhone 13".
// Handles slash-combined variants ("iPhone 12/12 Pro" → base "iPhone 12", variant "12/12 Pro")
// and lowercase suffix letters with no space ("iPhone 16e" → base "iPhone 16", variant "e").
// Used to group variant siblings (Pro, Pro Max, Mini, Plus, Air, e, …) together.
const VARIANT_SUFFIXES = [
  "pro max", "pro", "max", "mini", "plus", "ultra", "air", "fe",
];
function detectBaseModel(name: string): { base: string; variant: string | null } {
  const trimmed = name.trim();

  // Case 1: trailing single lowercase letter glued to a digit, e.g. "iPhone 16e"
  // → base = "iPhone 16", variant = "e"
  const glued = trimmed.match(/^(.*\d)([a-z])$/);
  if (glued) {
    return { base: glued[1].trim(), variant: glued[2].toUpperCase() };
  }

  // Case 2: slash-combined variant e.g. "iPhone 12/12 Pro" → base prefix before slash
  // We also want everything after the model number ("12") to be the variant label.
  const slash = trimmed.match(/^(.*?\s)(\d+)\/(.+)$/);
  if (slash) {
    const base = (slash[1] + slash[2]).trim(); // "iPhone 12"
    const variant = (slash[2] + "/" + slash[3]).trim(); // "12/12 Pro"
    return { base, variant };
  }

  // Case 3: trailing variant suffix word
  const lower = trimmed.toLowerCase();
  for (const suffix of VARIANT_SUFFIXES) {
    const re = new RegExp(`^(.*?)\\s+${suffix}\\s*$`, "i");
    const m = lower.match(re);
    if (m) {
      const baseLen = m[1].trim().length;
      const base = trimmed.slice(0, baseLen).trim();
      const variant = trimmed.slice(baseLen).trim();
      return { base, variant };
    }
  }
  return { base: trimmed, variant: null };
}

const POSCategoryBrowser = ({ onAddToCart }: Props) => {
  const { company } = useCompany();
  const cur = getCurrencySymbol(company);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  // path = breadcrumb of categories. Empty = at root showing top-level accessory categories.
  const [path, setPath] = useState<Category[]>([]);
  // When user picks a model-group (e.g. "iPhone 13"), show its variants in a sub-panel.
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  // Color filter for the products grid
  const [colorFilter, setColorFilter] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [catRes, invRes] = await Promise.all([
      supabase.from("product_categories").select("id, name, parent_id, icon").order("name"),
      supabase
        .from("inventory")
        .select("id, name, price, category_id, quantity_in_stock, warehouse_type")
        .eq("warehouse_type", "accessories")
        .limit(5000),
    ]);
    if (catRes.data) setCategories(catRes.data as Category[]);
    if (invRes.data) setProducts(invRes.data as Product[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Build category lookup
  const childrenByParent = useMemo(() => {
    const m = new Map<string | null, Category[]>();
    for (const c of categories) {
      const key = c.parent_id;
      if (!m.has(key)) m.set(key, []);
      m.get(key)!.push(c);
    }
    // sort each group by name with smart natural compare
    for (const arr of m.values()) {
      arr.sort((a, b) => a.name.localeCompare(b.name, "no", { numeric: true }));
    }
    return m;
  }, [categories]);

  // Find which categories are "relevant" — i.e. have at least one accessories product
  // somewhere in their subtree. We pre-compute for filtering at root level.
  const relevantCategoryIds = useMemo(() => {
    const direct = new Set<string>();
    for (const p of products) {
      if (p.category_id) direct.add(p.category_id);
    }
    const all = new Set<string>(direct);
    const catById = new Map(categories.map(c => [c.id, c]));
    const addAncestors = (id: string) => {
      const c = catById.get(id);
      if (!c) return;
      if (c.parent_id && !all.has(c.parent_id)) {
        all.add(c.parent_id);
        addAncestors(c.parent_id);
      }
    };
    direct.forEach(id => addAncestors(id));
    return all;
  }, [products, categories]);

  // Find Tilbehør root id — we want POS browser to start there
  const tilbehorRoot = useMemo(
    () => categories.find(c => c.parent_id === null && c.name.toLowerCase() === "tilbehør"),
    [categories]
  );

  const currentParentId = path.length === 0 ? tilbehorRoot?.id ?? null : path[path.length - 1].id;

  const currentChildren = useMemo(() => {
    const all = childrenByParent.get(currentParentId) || [];
    // Show ALL subcategories, including empty ones, so the POS reflects the
    // full category structure from the warehouse (e.g. Ladere, Skjermbeskyttere).
    return all;
  }, [currentParentId, childrenByParent]);

  // products directly in current category (only shown when no subcategories)
  const currentProducts = useMemo(() => {
    if (!currentParentId) return [];
    return products
      .filter(p => p.category_id === currentParentId)
      .sort((a, b) => a.name.localeCompare(b.name, "no", { numeric: true }));
  }, [currentParentId, products]);

  const handleNavigate = (cat: Category) => {
    setPath(prev => [...prev, cat]);
    setActiveGroup(null);
    setColorFilter(null);
  };

  const handleBack = () => {
    setPath(prev => prev.slice(0, -1));
    setActiveGroup(null);
    setColorFilter(null);
  };

  const handleHome = () => {
    setPath([]);
    setActiveGroup(null);
    setColorFilter(null);
  };

  const handleCrumbClick = (idx: number) => {
    setPath(prev => prev.slice(0, idx + 1));
    setActiveGroup(null);
    setColorFilter(null);
  };

  // Group sibling categories by base model (iPhone 13 + iPhone 13 Pro + iPhone 13 Mini → group "iPhone 13")
  const groupedChildren = useMemo(() => {
    const groups = new Map<string, Category[]>();
    const singles: Category[] = [];
    for (const c of currentChildren) {
      const { base, variant } = detectBaseModel(c.name);
      if (variant) {
        if (!groups.has(base)) groups.set(base, []);
        groups.get(base)!.push(c);
      } else {
        // also add the bare base (e.g. "iPhone 13" with no suffix) into the same group if siblings exist
        if (!groups.has(c.name)) groups.set(c.name, []);
        groups.get(c.name)!.push(c);
      }
    }
    // Promote groups with only 1 entry back to singles
    const finalGroups = new Map<string, Category[]>();
    for (const [base, cats] of groups) {
      if (cats.length === 1) singles.push(cats[0]);
      else finalGroups.set(base, cats.sort((a, b) => a.name.length - b.name.length));
    }
    return { groups: finalGroups, singles };
  }, [currentChildren]);

  // Products to display, optionally filtered by color
  const displayedProducts = useMemo(() => {
    if (!colorFilter) return currentProducts;
    return currentProducts.filter(p => detectColor(p.name)?.name === colorFilter);
  }, [currentProducts, colorFilter]);

  // Available colors (only those present in current products)
  const availableColors = useMemo(() => {
    const found = new Set<string>();
    for (const p of currentProducts) {
      const c = detectColor(p.name);
      if (c) found.add(c.name);
    }
    return CASE_COLORS.filter(c => found.has(c.name));
  }, [currentProducts]);

  const showProducts = currentChildren.length === 0 && currentProducts.length > 0;
  const showGrid = currentChildren.length > 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin mr-2" /> Laster kategorier...
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Breadcrumb / nav bar */}
      <div className="flex items-center gap-1 flex-wrap p-2 rounded-lg bg-muted/30 border">
        <Button
          size="sm"
          variant="ghost"
          className="h-7 px-2 gap-1 text-xs"
          onClick={handleHome}
          disabled={path.length === 0}
        >
          <Home className="h-3.5 w-3.5" /> Tilbehør
        </Button>
        {path.length > 0 && (
          <Button
            size="sm"
            variant="ghost"
            className="h-7 px-2 gap-1 text-xs"
            onClick={handleBack}
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Tilbake
          </Button>
        )}
        {path.map((cat, idx) => (
          <div key={cat.id} className="flex items-center gap-1">
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
            <button
              onClick={() => handleCrumbClick(idx)}
              className={cn(
                "text-xs font-medium px-2 py-1 rounded hover:bg-accent transition-colors",
                idx === path.length - 1 && "text-primary"
              )}
            >
              {cat.name}
            </button>
          </div>
        ))}
      </div>

      {/* Body */}
      {showProducts ? (
        <>
          {availableColors.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap p-2 rounded-lg bg-muted/30 border">
              <Palette className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-[11px] text-muted-foreground mr-1">Farge:</span>
              <button
                onClick={() => setColorFilter(null)}
                className={cn(
                  "text-[11px] px-2 py-0.5 rounded-full border transition-colors",
                  !colorFilter ? "bg-primary text-primary-foreground border-primary" : "bg-background hover:bg-accent"
                )}
              >
                Alle
              </button>
              {availableColors.map(c => {
                const active = colorFilter === c.name;
                return (
                  <button
                    key={c.name}
                    onClick={() => setColorFilter(active ? null : c.name)}
                    className={cn(
                      "flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border transition-all",
                      active ? "ring-2 ring-primary border-primary" : "bg-background hover:bg-accent"
                    )}
                    title={c.name}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-border/50"
                      style={{ background: c.hex }}
                    />
                    {c.name}
                  </button>
                );
              })}
            </div>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
          {displayedProducts.map(p => {
            const outOfStock = p.quantity_in_stock <= 0;
            const color = detectColor(p.name);
            return (
              <button
                key={p.id}
                onClick={() => onAddToCart(p.name, Number(p.price), p.id)}
                className={cn(
                  "relative p-3 rounded-lg border bg-card hover:bg-accent text-left transition-colors min-h-[88px] flex flex-col justify-between",
                  outOfStock && "opacity-60"
                )}
                style={color ? { borderLeftWidth: 4, borderLeftColor: color.hex } : undefined}
              >
                <div className="flex items-start gap-2">
                  {color ? (
                    <span
                      className="w-4 h-4 rounded-full border border-border/60 shrink-0 mt-0.5"
                      style={{ background: color.hex }}
                      title={color.name}
                    />
                  ) : (
                    <Package className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                  )}
                  <p className="text-sm font-medium leading-tight line-clamp-2">{p.name}</p>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-sm font-bold text-primary">
                    {cur} {Number(p.price).toFixed(0)}
                  </span>
                  <Badge
                    variant={outOfStock ? "destructive" : "secondary"}
                    className="text-[10px] px-1.5 py-0"
                  >
                    {p.quantity_in_stock} stk
                  </Badge>
                </div>
              </button>
            );
          })}
          </div>
          {displayedProducts.length === 0 && colorFilter && (
            <p className="text-center text-sm text-muted-foreground py-6">
              Ingen produkter i fargen {colorFilter}.
            </p>
          )}
        </>
      ) : showGrid ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
          {/* Grouped model containers (e.g. iPhone 13 → 13, 13 Pro, 13 Mini, 13 Pro Max) */}
          {Array.from(groupedChildren.groups.entries()).map(([base, cats]) => {
            const totalCount = cats.reduce(
              (sum, c) => sum + countProductsInSubtree(c.id, childrenByParent, products),
              0
            );
            const isOpen = activeGroup === base;
            // Use icon from the first category in the group (they share a base model)
            const GroupIcon = getCategoryIcon(cats[0]?.icon);
            return (
              <div key={base} className={cn("relative", isOpen && "col-span-2 sm:col-span-3 md:col-span-4 lg:col-span-5")}>
                <button
                  onClick={() => setActiveGroup(isOpen ? null : base)}
                  className={cn(
                    "w-full p-4 rounded-lg border bg-card hover:bg-accent text-left transition-colors min-h-[120px] flex flex-col justify-between gap-2",
                    isOpen && "ring-2 ring-primary"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <GroupIcon className="h-10 w-10 text-primary shrink-0" strokeWidth={1.5} />
                    <span className="text-sm font-semibold leading-tight flex-1">{base}</span>
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 self-start">
                      {cats.length} modeller
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-muted-foreground">{totalCount} produkter totalt</span>
                    <ChevronRight className={cn("h-4 w-4 text-muted-foreground transition-transform", isOpen && "rotate-90")} />
                  </div>
                </button>
                {isOpen && (
                  <div className="mt-2 p-2 rounded-lg border-2 border-dashed border-primary/40 bg-muted/20">
                    <p className="text-[11px] text-muted-foreground mb-2 px-1">Velg modell:</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                      {cats.map(cat => {
                        const count = countProductsInSubtree(cat.id, childrenByParent, products);
                        const variantLabel = detectBaseModel(cat.name).variant || "Standard";
                        return (
                          <button
                            key={cat.id}
                            onClick={() => handleNavigate(cat)}
                            className="p-2 rounded-md border bg-card hover:bg-accent text-left transition-colors flex flex-col gap-0.5"
                          >
                            <span className="text-xs font-semibold leading-tight">{variantLabel}</span>
                            <span className="text-[10px] text-muted-foreground">{count} stk</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {/* Singles (categories without sibling-variants) */}
          {groupedChildren.singles.map(cat => {
            const count = countProductsInSubtree(cat.id, childrenByParent, products);
            const CatIcon = getCategoryIcon(cat.icon);
            return (
              <button
                key={cat.id}
                onClick={() => handleNavigate(cat)}
                className="p-4 rounded-lg border bg-card hover:bg-accent text-left transition-colors min-h-[120px] flex flex-col justify-between gap-2"
              >
                <div className="flex items-center gap-3">
                  <CatIcon className="h-10 w-10 text-primary shrink-0" strokeWidth={1.5} />
                  <span className="text-sm font-semibold leading-tight flex-1">{cat.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">{count} produkter</span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          <Package className="h-10 w-10 mx-auto mb-2 opacity-30" />
          <p className="text-sm">Ingen produkter eller underkategorier her ennå</p>
          <p className="text-xs">Legg til produkter i denne kategorien fra Tilbehørs-lageret.</p>
        </div>
      )}
    </div>
  );
};

function countProductsInSubtree(
  catId: string,
  childrenByParent: Map<string | null, Category[]>,
  products: Product[]
): number {
  let total = products.filter(p => p.category_id === catId).length;
  const kids = childrenByParent.get(catId) || [];
  for (const k of kids) total += countProductsInSubtree(k.id, childrenByParent, products);
  return total;
}

export default POSCategoryBrowser;