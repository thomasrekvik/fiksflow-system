import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type PosSection = {
  id: string;
  title: string;
  sort_order: number;
  width: "narrow" | "normal" | "wide";
  is_active: boolean;
  model_options: string[] | null;
  model_label: string | null;
};

export type PosSectionTab = {
  id: string;
  section_id: string;
  title: string;
  sort_order: number;
  model_options: string[] | null;
  model_label: string | null;
  is_active: boolean;
};

export type PosButton = {
  id: string;
  section_id: string;
  tab_id: string | null;
  label: string;
  product_name: string;
  price: number;
  color: string | null;
  size: "small" | "medium" | "large";
  inventory_id: string | null;
  group_label: string | null;
  group_cols: number;
  model_placement: "none" | "prefix" | "suffix";
  sort_order: number;
  is_active: boolean;
  use_inventory_price: boolean;
};

export const usePosLayout = () => {
  const [sections, setSections] = useState<PosSection[]>([]);
  const [tabs, setTabs] = useState<PosSectionTab[]>([]);
  const [buttons, setButtons] = useState<PosButton[]>([]);
  const [stockMap, setStockMap] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  const fetchLayout = useCallback(async () => {
    const [secRes, tabRes, btnRes, invRes] = await Promise.all([
      supabase.from("pos_sections").select("*").eq("is_active", true).order("sort_order"),
      supabase.from("pos_section_tabs").select("*").eq("is_active", true).order("sort_order"),
      supabase.from("pos_buttons").select("*").eq("is_active", true).order("sort_order"),
      supabase.from("inventory").select("id, quantity_in_stock, price").limit(2000),
    ]);
    if (secRes.data) setSections(secRes.data as PosSection[]);
    if (tabRes.data) setTabs(tabRes.data as PosSectionTab[]);
    if (btnRes.data) {
      const list = (btnRes.data as any[]).map(b => ({
        ...b,
        use_inventory_price: !!b.use_inventory_price,
      })) as PosButton[];
      // override price from inventory when use_inventory_price is on
      if (invRes.data) {
        const priceLookup = new Map((invRes.data as any[]).map(r => [r.id, Number(r.price)]));
        for (const b of list) {
          if (b.use_inventory_price && b.inventory_id && priceLookup.has(b.inventory_id)) {
            b.price = priceLookup.get(b.inventory_id) || 0;
          }
        }
      }
      setButtons(list);
    }
    if (invRes.data) {
      const m: Record<string, number> = {};
      for (const row of invRes.data as any[]) m[row.id] = row.quantity_in_stock ?? 0;
      setStockMap(m);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchLayout();
  }, [fetchLayout]);

  const tabsBySection = (sectionId: string) =>
    tabs.filter(t => t.section_id === sectionId).sort((a, b) => a.sort_order - b.sort_order);

  const buttonsBySection = (sectionId: string, tabId?: string | null) =>
    buttons
      .filter(b => b.section_id === sectionId && (tabId === undefined ? true : b.tab_id === tabId))
      .sort((a, b) => a.sort_order - b.sort_order);

  return { sections, tabs, buttons, tabsBySection, buttonsBySection, stockMap, loading, refetch: fetchLayout };
};

// ---------- Helper functions for the editor (used by POS.tsx) ----------

export const duplicateButton = async (btn: PosButton) => {
  const { data, error } = await supabase
    .from("pos_buttons")
    .insert({
      section_id: btn.section_id,
      tab_id: btn.tab_id,
      label: `${btn.label} (kopi)`,
      product_name: btn.product_name,
      price: btn.price,
      color: btn.color,
      size: btn.size,
      inventory_id: btn.inventory_id,
      group_label: btn.group_label,
      group_cols: btn.group_cols,
      model_placement: btn.model_placement,
      sort_order: btn.sort_order + 1,
      use_inventory_price: btn.use_inventory_price,
    })
    .select()
    .single();
  return { data, error };
};

export const duplicateTab = async (tab: PosSectionTab, sourceButtons: PosButton[]) => {
  const { data: newTab, error } = await supabase
    .from("pos_section_tabs")
    .insert({
      section_id: tab.section_id,
      title: `${tab.title} (kopi)`,
      sort_order: tab.sort_order + 1,
      model_options: tab.model_options,
      model_label: tab.model_label,
    })
    .select()
    .single();
  if (error || !newTab) return { error };
  if (sourceButtons.length > 0) {
    const rows = sourceButtons.map((b, i) => ({
      section_id: tab.section_id,
      tab_id: newTab.id,
      label: b.label,
      product_name: b.product_name,
      price: b.price,
      color: b.color,
      size: b.size,
      inventory_id: b.inventory_id,
      group_label: b.group_label,
      group_cols: b.group_cols,
      model_placement: b.model_placement,
      sort_order: i,
      use_inventory_price: b.use_inventory_price,
    }));
    const ins = await supabase.from("pos_buttons").insert(rows);
    if (ins.error) return { error: ins.error };
  }
  return { data: newTab };
};
