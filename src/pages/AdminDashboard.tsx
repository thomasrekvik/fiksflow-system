import { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { LogOut, ShoppingCart } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { userHasRole } from "@/lib/auth";
import { useCompany } from "@/hooks/use-company";
import { useActiveLocation } from "@/hooks/use-active-location";
import LocationPickerDialog from "@/components/LocationPickerDialog";
import AdminSidebar, { type AdminPage } from "@/components/admin/AdminSidebar";
import CompanySettingsTab from "@/components/admin/CompanySettingsTab";
import DashboardTab from "@/components/admin/DashboardTab";
import RepairsTab from "@/components/admin/RepairsTab";
import PartsInventoryTab from "@/components/admin/PartsInventoryTab";
import AccessoriesInventoryTab from "@/components/admin/AccessoriesInventoryTab";
import GoodsReceiptTab from "@/components/admin/GoodsReceiptTab";
import InternalOrdersTab from "@/components/admin/InternalOrdersTab";
import StoreHoursTab from "@/components/admin/StoreHoursTab";
import CustomerHistoryTab from "@/components/admin/CustomerHistoryTab";
import BookingsTab from "@/components/admin/BookingsTab";
import LostCustomersTab from "@/components/admin/LostCustomersTab";
import UsersTab from "@/components/admin/UsersTab";
import ActivityLogTab from "@/components/admin/ActivityLogTab";
import InventoryCountTab from "@/components/admin/InventoryCountTab";
import StaffChat from "@/components/admin/StaffChat";

type Repair = {
  id: string; reference_number: string; customer_name: string; phone_number: string;
  device_type: string; brand_model: string; imei: string | null; problem_description: string;
  preferred_time: string | null; location: string; status: number;
  technician_notes: string | null; estimated_price: string | null;
  technician_name: string | null; internal_notes: string | null;
  forwarded: boolean; forwarded_from: string | null; forwarded_to: string | null;
  created_at: string; updated_at: string;
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { slug } = useParams<{ slug?: string }>();
  const loginPath = slug ? `/${slug}` : "/";
  const { locations } = useCompany();
  const { activeLocation, setActiveLocation, needsSelection } = useActiveLocation();
  const [activePage, setActivePage] = useState<AdminPage>("dashboard");
  const [repairs, setRepairs] = useState<Repair[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);

  const selectedLocation = activeLocation || "all";
  const setSelectedLocation = (loc: string) => setActiveLocation(loc);

  // Default til "Alle avdelinger" hvis ikke satt — ingen popup første gang.
  // Bruker kan bytte i header-velgeren når som helst.
  useEffect(() => {
    if (needsSelection) setActiveLocation("all");
  }, [needsSelection, setActiveLocation]);

  useEffect(() => { checkAuth(); fetchUserName(); }, []);
  useEffect(() => { fetchRepairs(); }, [selectedLocation]);

  const fetchUserName = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      const { data } = await supabase.from("user_profiles").select("display_name").eq("user_id", session.user.id).maybeSingle();
      setUserName(data?.display_name || session.user.email?.split("@")[0] || "");
    }
  };

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { navigate(loginPath); return; }
    const isAdmin = await userHasRole(session.user.id, "admin");
    if (!isAdmin) navigate(loginPath);
  };

  const fetchRepairs = useCallback(async () => {
    let query = supabase.from("repairs").select("*").order("created_at", { ascending: false });
    if (selectedLocation !== "all") query = query.eq("location", selectedLocation as any);
    const { data } = await query;
    if (data) setRepairs(data as Repair[]);
    setLoading(false);
  }, [selectedLocation]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate(loginPath);
  };

  const pageTitle: Record<AdminPage, string> = {
    dashboard: "Dashboard", repairs: "Reparasjoner", bookings: "Bookinger",
    "parts-inventory": "Delelager", "accessories-inventory": "Tilbehørslager",
    "goods-receipt": "Varemottak", "internal-orders": "Internordre",
    "inventory-count": "Varetelling", "store-hours": "Åpningstider", "customer-history": "Kundehistorikk",
    "lost-customers": "Mistet kunder",
    users: "Brukere", "activity-log": "Aktivitetslogg", company: "Bedrift",
  };

  const renderPage = () => {
    switch (activePage) {
      case "dashboard": return <DashboardTab selectedLocation={selectedLocation} onNavigate={setActivePage} />;
      case "repairs": return <RepairsTab repairs={repairs} loading={loading} onRefresh={fetchRepairs} selectedLocation={selectedLocation} />;
      case "bookings": return <BookingsTab selectedLocation={selectedLocation} />;
      case "parts-inventory": return <PartsInventoryTab selectedLocation={selectedLocation} />;
      case "accessories-inventory": return <AccessoriesInventoryTab selectedLocation={selectedLocation} />;
      case "goods-receipt": return <GoodsReceiptTab selectedLocation={selectedLocation} />;
      case "internal-orders": return <InternalOrdersTab selectedLocation={selectedLocation} />;
      case "inventory-count": return <InventoryCountTab selectedLocation={selectedLocation} />;
      case "store-hours": return <StoreHoursTab />;
      case "customer-history": return <CustomerHistoryTab />;
      case "lost-customers": return <LostCustomersTab selectedLocation={selectedLocation} />;
      case "users": return <UsersTab />;
      case "activity-log": return <ActivityLogTab />;
      case "company": return <CompanySettingsTab />;
      default: return <DashboardTab selectedLocation={selectedLocation} />;
    }
  };

  return (
    <SidebarProvider>
      <LocationPickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        allowAll
        title="Velg avdeling"
        description="Hvilken avdeling skal du administrere? Du kan endre dette når som helst i toppmenyen."
      />
      <div className="min-h-screen flex w-full bg-background">
        <AdminSidebar activePage={activePage} onNavigate={setActivePage} />
        <div className="flex-1 flex flex-col min-w-0">
           <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl px-3 md:px-5 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 md:gap-3 min-w-0">
              <SidebarTrigger className="hover:bg-accent" />
              <div className="hidden md:block h-6 w-px bg-border mx-1" />
              <h1 className="text-base md:text-lg font-semibold tracking-tight text-foreground truncate">
                {pageTitle[activePage]}
              </h1>
            </div>
            <div className="flex items-center gap-2 md:gap-3">
              {userName && (
                <span className="text-sm text-muted-foreground hidden xl:block">
                  Hei, <span className="font-medium text-foreground">{userName}</span> 👋
                </span>
              )}
              <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                <SelectTrigger className="w-[130px] md:w-[200px] text-xs md:text-sm bg-card/60 border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle avdelinger</SelectItem>
                  {locations.map(loc => <SelectItem key={loc.id} value={loc.name}>{loc.name}</SelectItem>)}
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" onClick={() => window.open("/pos", "_blank")} className="gap-2 hidden md:flex border-border hover:border-[hsl(var(--accent-lime))] hover:text-[hsl(var(--accent-lime))] transition-colors">
                <ShoppingCart className="h-4 w-4" /> Kasse
              </Button>
              <Button variant="outline" size="icon" onClick={() => window.open("/pos", "_blank")} className="md:hidden h-8 w-8">
                <ShoppingCart className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2 hidden md:flex text-muted-foreground hover:text-destructive">
                <LogOut className="h-4 w-4" /> Logg ut
              </Button>
              <Button variant="ghost" size="icon" onClick={handleLogout} className="md:hidden h-8 w-8 text-muted-foreground hover:text-destructive">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
           </header>
          <main className="flex-1 p-4 md:p-6 overflow-auto relative">
            <div className="absolute inset-0 bg-mesh pointer-events-none" />
            <div className="absolute inset-0 app-grid pointer-events-none opacity-50" />
            <div className="relative z-10">{renderPage()}</div>
          </main>
          <StaffChat currentLocation={selectedLocation} />
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminDashboard;
