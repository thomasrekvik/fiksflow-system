import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { userHasRole } from "@/lib/auth";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import SuperAdminSidebar, { SuperAdminPage } from "@/components/superadmin/SuperAdminSidebar";
import SuperDashboardTab from "@/components/superadmin/SuperDashboardTab";
import SuperTenantsTab from "@/components/superadmin/SuperTenantsTab";
import SuperSignupsTab from "@/components/superadmin/SuperSignupsTab";
import SuperInvoicesTab from "@/components/superadmin/SuperInvoicesTab";
import SuperSystemTab from "@/components/superadmin/SuperSystemTab";
import SuperUsersTab from "@/components/superadmin/SuperUsersTab";
import SuperEmailsTab from "@/components/superadmin/SuperEmailsTab";
import { Skeleton } from "@/components/ui/skeleton";

const SuperAdminDashboard = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState<SuperAdminPage>("dashboard");
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    const check = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) { navigate("/superadmin/login"); return; }
      const isSuper = await userHasRole(session.user.id, "superadmin");
      if (!isSuper) {
        await supabase.auth.signOut();
        navigate("/superadmin/login");
        return;
      }
      setAuthorized(true);
    };
    check();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) navigate("/superadmin/login");
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  if (authorized === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Skeleton className="h-8 w-32" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <SuperAdminSidebar activePage={page} onNavigate={setPage} />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 border-b border-border flex items-center px-4 gap-3 bg-card/40 backdrop-blur">
            <SidebarTrigger />
            <div className="text-sm font-medium text-muted-foreground">Superadmin</div>
          </header>
          <main className="flex-1 p-6 overflow-auto">
            {page === "dashboard" && <SuperDashboardTab />}
            {page === "tenants" && <SuperTenantsTab />}
            {page === "signups" && <SuperSignupsTab />}
            {page === "invoices" && <SuperInvoicesTab />}
            {page === "system" && <SuperSystemTab />}
            {page === "users" && <SuperUsersTab />}
            {page === "emails" && <SuperEmailsTab />}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default SuperAdminDashboard;