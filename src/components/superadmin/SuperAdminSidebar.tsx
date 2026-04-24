import { LayoutDashboard, Building2, FileText, Inbox, Activity, ShieldCheck, LogOut, Moon, Sun, Users, Mail } from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/use-theme";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

export type SuperAdminPage = "dashboard" | "tenants" | "signups" | "invoices" | "system" | "users" | "emails";

interface Props {
  activePage: SuperAdminPage;
  onNavigate: (page: SuperAdminPage) => void;
}

const SuperAdminSidebar = ({ activePage, onNavigate }: Props) => {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const sections = [
    { label: "OVERSIKT", items: [
      { id: "dashboard" as const, label: "Dashboard", icon: LayoutDashboard },
    ]},
    { label: "KUNDER", items: [
      { id: "signups" as const, label: "Bestillinger", icon: Inbox },
      { id: "tenants" as const, label: "Bedrifter", icon: Building2 },
    ]},
    { label: "ØKONOMI", items: [
      { id: "invoices" as const, label: "Fakturering", icon: FileText },
    ]},
    { label: "DRIFT", items: [
      { id: "system" as const, label: "Systemhelse", icon: Activity },
      { id: "emails" as const, label: "E-post", icon: Mail },
      { id: "users" as const, label: "Superadmins", icon: Users },
    ]},
  ];

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/superadmin/login");
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarContent className="flex flex-col h-full relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full opacity-40 blur-3xl"
          style={{ background: "radial-gradient(circle, hsl(var(--primary) / 0.7), transparent 70%)" }} />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -right-16 w-72 h-72 rounded-full opacity-30 blur-3xl"
          style={{ background: "radial-gradient(circle, hsl(262 83% 60% / 0.7), transparent 70%)" }} />

        <div className="relative px-3 py-4 border-b border-sidebar-border mb-2">
          {!collapsed ? (
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-elegant">
                <ShieldCheck className="h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-sm truncate text-sidebar-foreground">Superadmin</div>
                <div className="text-[10px] uppercase tracking-wider text-sidebar-foreground/50">Plattform</div>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                <ShieldCheck className="h-4 w-4 text-primary-foreground" strokeWidth={2.5} />
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 relative">
          {sections.map(section => (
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
                            ? "relative bg-sidebar-accent text-sidebar-accent-foreground font-medium before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:h-5 before:w-0.5 before:rounded-r before:bg-primary before:shadow-[0_0_12px_hsl(var(--primary))]"
                            : "hover:bg-sidebar-accent/60 transition-colors"
                        }
                      >
                        <item.icon className={`h-4 w-4 ${activePage === item.id ? "text-primary" : ""}`} />
                        {!collapsed && <span>{item.label}</span>}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </div>

        <div className="p-2 border-t border-sidebar-border relative space-y-1">
          <Button variant="ghost" size={collapsed ? "icon" : "sm"} onClick={toggleTheme}
            className="w-full justify-start gap-2 text-sidebar-foreground hover:bg-sidebar-accent">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {!collapsed && (theme === "dark" ? "Lyst tema" : "Mørkt tema")}
          </Button>
          <Button variant="ghost" size={collapsed ? "icon" : "sm"} onClick={handleLogout}
            className="w-full justify-start gap-2 text-sidebar-foreground hover:bg-destructive/20 hover:text-destructive">
            <LogOut className="h-4 w-4" />
            {!collapsed && "Logg ut"}
          </Button>
        </div>
      </SidebarContent>
    </Sidebar>
  );
};

export default SuperAdminSidebar;