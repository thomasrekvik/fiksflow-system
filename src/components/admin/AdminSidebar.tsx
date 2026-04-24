import {
  LayoutDashboard, Wrench, Package, PackagePlus, ArrowLeftRight,
  Clock, Users, CalendarCheck, Moon, Sun, History, UserCog, ClipboardCheck,
  Cpu, ShoppingBag, Building2, Frown, Zap,
} from "lucide-react";
import { useCompany } from "@/hooks/use-company";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/use-theme";

type AdminPage =
  | "dashboard" | "repairs" | "bookings" | "parts-inventory" | "accessories-inventory" | "goods-receipt"
  | "internal-orders" | "inventory-count" | "store-hours" | "customer-history" | "lost-customers" | "users" | "activity-log" | "company";

interface AdminSidebarProps {
  activePage: AdminPage;
  onNavigate: (page: AdminPage) => void;
}

const AdminSidebar = ({ activePage, onNavigate }: AdminSidebarProps) => {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { theme, toggleTheme } = useTheme();
  const { company, locations } = useCompany();
  const [todayHours, setTodayHours] = useState<string>("");

  useEffect(() => {
    if (!locations[0]) return;
    const dow = new Date().getDay();
    supabase
      .from("store_hours")
      .select("open_time, close_time, is_closed")
      .eq("location", locations[0].name)
      .eq("day_of_week", dow)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) { setTodayHours(""); return; }
        if (data.is_closed) { setTodayHours("Stengt i dag"); return; }
        const fmt = (t: string | null) => (t ? t.slice(0, 5) : "");
        setTodayHours(`I dag ${fmt(data.open_time)}–${fmt(data.close_time)}`);
      });
  }, [locations]);

  const menuSections = [
    { label: "OVERSIKT", items: [
      { id: "dashboard" as AdminPage, label: "Dashboard", icon: LayoutDashboard },
    ]},
    { label: "ORDRE", items: [
      { id: "repairs" as AdminPage, label: "Reparasjoner", icon: Wrench },
      { id: "bookings" as AdminPage, label: "Bookinger", icon: CalendarCheck },
      { id: "customer-history" as AdminPage, label: "Kundehistorikk", icon: Users },
      { id: "lost-customers" as AdminPage, label: "Mistet kunder", icon: Frown },
    ]},
    { label: "LAGER", items: [
      { id: "goods-receipt" as AdminPage, label: "Varemottak", icon: PackagePlus },
      { id: "internal-orders" as AdminPage, label: "Internordre", icon: ArrowLeftRight },
      { id: "parts-inventory" as AdminPage, label: "Delelager", icon: Cpu },
      { id: "accessories-inventory" as AdminPage, label: "Tilbehørslager", icon: ShoppingBag },
      { id: "inventory-count" as AdminPage, label: "Varetelling", icon: ClipboardCheck },
    ]},
    { label: "INNSTILLINGER", items: [
      { id: "company" as AdminPage, label: "Bedrift", icon: Building2 },
      { id: "store-hours" as AdminPage, label: "Åpningstider", icon: Clock },
      { id: "users" as AdminPage, label: "Brukere", icon: UserCog },
      { id: "activity-log" as AdminPage, label: "Aktivitetslogg", icon: History },
    ]},
  ];

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarContent className="flex flex-col h-full relative overflow-hidden">
        {/* Glowing accents — top lime, bottom blue */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full opacity-50 blur-3xl"
          style={{ background: "radial-gradient(circle, hsl(var(--accent-lime) / 0.7), transparent 70%)" }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -right-16 w-72 h-72 rounded-full opacity-40 blur-3xl"
          style={{ background: "radial-gradient(circle, hsl(var(--primary) / 0.8), transparent 70%)" }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 -left-20 w-56 h-56 rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, hsl(262 83% 60% / 0.7), transparent 70%)" }}
        />
        <div className="relative px-3 py-4 border-b border-sidebar-border mb-2">
          {!collapsed ? (
            <div className="flex items-center gap-3">
              {company?.logo_url ? (
                <img src={company.logo_url} alt={company.name} className="h-9 w-9 rounded-lg object-contain bg-sidebar-accent p-1 ring-1 ring-sidebar-border" />
              ) : (
                <div className="h-9 w-9 rounded-lg bg-gradient-accent flex items-center justify-center shadow-lime-glow">
                  <Zap className="h-5 w-5 text-[hsl(var(--accent-lime-foreground))]" strokeWidth={2.5} />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-sm truncate text-sidebar-foreground">{company?.name || "Verksted"}</div>
                {company?.phone || todayHours ? (
                  <div className="text-[10px] text-sidebar-foreground/60 truncate leading-tight mt-0.5">
                    {company?.phone}
                    {company?.phone && todayHours && " · "}
                    {todayHours}
                  </div>
                ) : (
                  <div className="text-[10px] uppercase tracking-wider text-sidebar-foreground/50">Admin</div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              {company?.logo_url ? (
                <img src={company.logo_url} alt={company.name} className="h-8 w-8 rounded-lg object-contain bg-sidebar-accent p-0.5" />
              ) : (
                <div className="h-8 w-8 rounded-lg bg-gradient-accent flex items-center justify-center">
                  <Zap className="h-4 w-4 text-[hsl(var(--accent-lime-foreground))]" strokeWidth={2.5} />
                </div>
              )}
            </div>
          )}
        </div>
        <div className="flex-1 relative">
          {menuSections.map(section => (
            <SidebarGroup key={section.label}>
              {!collapsed && (
                <SidebarGroupLabel className="text-[10px] font-semibold tracking-[0.15em] text-sidebar-foreground/40">
                  {section.label}
                </SidebarGroupLabel>
              )}
              <SidebarGroupContent>
                <SidebarMenu>
                  {section.items.map(item => (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        onClick={() => onNavigate(item.id)}
                        isActive={activePage === item.id}
                        tooltip={item.label}
                        className={
                          activePage === item.id
                            ? "relative bg-sidebar-accent text-sidebar-accent-foreground font-medium before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:h-5 before:w-0.5 before:rounded-r before:bg-[hsl(var(--accent-lime))] before:shadow-[0_0_12px_hsl(var(--accent-lime))]"
                            : "hover:bg-sidebar-accent/60 transition-colors"
                        }
                      >
                        <item.icon className={`h-4 w-4 ${activePage === item.id ? "text-[hsl(var(--accent-lime))]" : ""}`} />
                        {!collapsed && <span>{item.label}</span>}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </div>
        <div className="p-2 border-t border-sidebar-border relative">
          <Button
            variant="ghost"
            size={collapsed ? "icon" : "sm"}
            onClick={toggleTheme}
            className="w-full justify-start gap-2 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {!collapsed && (theme === "dark" ? "Lyst tema" : "Mørkt tema")}
          </Button>
        </div>
      </SidebarContent>
    </Sidebar>
  );
};

export default AdminSidebar;
export type { AdminPage };
