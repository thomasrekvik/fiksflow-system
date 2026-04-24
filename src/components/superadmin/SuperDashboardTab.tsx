import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Building2, Wrench, MessageSquare, TrendingUp, Inbox, Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatOreCurrency } from "@/lib/formatHelpers";

type Stats = {
  tenants: number;
  users: number;
  repairs30: number;
  bookings30: number;
  smsThisMonth: number;
  smsRevenueOre: number;
  newSignups: number;
  outstandingInvoicesOre: number;
};

const StatCard = ({ icon: Icon, label, value, sub, color }: {
  icon: any; label: string; value: string; sub?: string; color: string;
}) => (
  <Card className="p-5 relative overflow-hidden">
    <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full opacity-20 blur-2xl"
      style={{ background: `radial-gradient(circle, ${color}, transparent 70%)` }} />
    <div className="relative flex items-start justify-between">
      <div>
        <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium">{label}</p>
        <p className="text-2xl font-bold mt-1.5">{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
      </div>
      <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
        <Icon className="h-5 w-5" style={{ color }} />
      </div>
    </div>
  </Card>
);

const SuperDashboardTab = () => {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    const load = async () => {
      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

      const [tenants, profiles, repairs, bookings, sms, signups, invoices] = await Promise.all([
        supabase.from("tenants").select("id", { count: "exact", head: true }),
        supabase.from("user_profiles").select("id", { count: "exact", head: true }),
        supabase.from("repairs").select("id", { count: "exact", head: true }).gte("created_at", thirtyDaysAgo),
        supabase.from("bookings").select("id", { count: "exact", head: true }).gte("created_at", thirtyDaysAgo),
        supabase.from("sms_send_log").select("price_ore").gte("created_at", monthStart.toISOString()).eq("status", "sent"),
        supabase.from("signups" as any).select("id", { count: "exact", head: true }).eq("status", "new"),
        supabase.from("invoices" as any).select("total_ore").in("status", ["sent", "overdue"]),
      ]);

      const smsCount = sms.data?.length || 0;
      const smsRevenueOre = (sms.data || []).reduce((sum: number, r: any) => sum + (r.price_ore || 0), 0);
      const outstandingInvoicesOre = (invoices.data || []).reduce((sum: number, r: any) => sum + (r.total_ore || 0), 0);

      setStats({
        tenants: tenants.count || 0,
        users: profiles.count || 0,
        repairs30: repairs.count || 0,
        bookings30: bookings.count || 0,
        smsThisMonth: smsCount,
        smsRevenueOre,
        newSignups: signups.count || 0,
        outstandingInvoicesOre,
      });
    };
    load();
  }, []);

  const fmt = (ore: number) => formatOreCurrency(ore);

  if (!stats) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-lg" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Plattformoversikt</h1>
        <p className="text-sm text-muted-foreground mt-1">Samlede nøkkeltall på tvers av alle bedrifter</p>
      </div>

      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Plattform</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Building2} label="Aktive bedrifter" value={String(stats.tenants)} color="hsl(var(--primary))" />
          <StatCard icon={Users} label="Totalt brukere" value={String(stats.users)} color="hsl(262 83% 60%)" />
          <StatCard icon={Inbox} label="Nye bestillinger" value={String(stats.newSignups)} sub="venter på behandling" color="hsl(var(--accent-lime))" />
          <StatCard icon={TrendingUp} label="Utestående faktura" value={fmt(stats.outstandingInvoicesOre)} color="hsl(38 92% 50%)" />
        </div>
      </div>

      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Aktivitet siste 30 dager</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Wrench} label="Reparasjoner" value={String(stats.repairs30)} color="hsl(var(--primary))" />
          <StatCard icon={Inbox} label="Bookinger" value={String(stats.bookings30)} color="hsl(262 83% 60%)" />
          <StatCard icon={MessageSquare} label="SMS sendt (mnd)" value={String(stats.smsThisMonth)} color="hsl(var(--accent-lime))" />
          <StatCard icon={TrendingUp} label="SMS-omsetning (mnd)" value={fmt(stats.smsRevenueOre)} color="hsl(38 92% 50%)" />
        </div>
      </div>

      <Card className="p-6">
        <h3 className="font-semibold mb-1">📈 Mer kommer</h3>
        <p className="text-sm text-muted-foreground">
          Grafer for vekst, MRR/ARR, churn og per-bedrift-helse legges til i Leveranse 2 og 3.
        </p>
      </Card>
    </div>
  );
};

export default SuperDashboardTab;