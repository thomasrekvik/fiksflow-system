import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type Stats = {
  smsSent: number; smsFailed: number; emailSent: number; emailFailed: number; emailDlq: number;
};

const SuperSystemTab = () => {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    const load = async () => {
      const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const [smsS, smsF, emS, emF, emD] = await Promise.all([
        supabase.from("sms_send_log").select("id", { count: "exact", head: true }).eq("status", "sent").gte("created_at", since),
        supabase.from("sms_send_log").select("id", { count: "exact", head: true }).eq("status", "failed").gte("created_at", since),
        supabase.from("email_send_log").select("id", { count: "exact", head: true }).eq("status", "sent").gte("created_at", since),
        supabase.from("email_send_log").select("id", { count: "exact", head: true }).eq("status", "failed").gte("created_at", since),
        supabase.from("email_send_log").select("id", { count: "exact", head: true }).eq("status", "dlq").gte("created_at", since),
      ]);
      setStats({
        smsSent: smsS.count || 0,
        smsFailed: smsF.count || 0,
        emailSent: emS.count || 0,
        emailFailed: emF.count || 0,
        emailDlq: emD.count || 0,
      });
    };
    load();
  }, []);

  if (!stats) {
    return <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-lg" />)}</div>;
  }

  const smsHealthy = stats.smsFailed === 0 || stats.smsFailed / Math.max(1, stats.smsSent + stats.smsFailed) < 0.05;
  const emailHealthy = (stats.emailFailed + stats.emailDlq) === 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Systemhelse</h1>
        <p className="text-sm text-muted-foreground mt-1">Status siste 7 dager</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold flex items-center gap-2"><Activity className="h-4 w-4" />SMS</h3>
            {smsHealthy
              ? <Badge className="bg-[hsl(var(--accent-lime))] text-[hsl(var(--accent-lime-foreground))]"><CheckCircle2 className="h-3 w-3 mr-1" />Sunn</Badge>
              : <Badge variant="destructive"><AlertTriangle className="h-3 w-3 mr-1" />Sjekk</Badge>}
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Sendt</span><span className="font-medium">{stats.smsSent}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Feilet</span><span className={`font-medium ${stats.smsFailed > 0 ? "text-destructive" : ""}`}>{stats.smsFailed}</span></div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold flex items-center gap-2"><Activity className="h-4 w-4" />E-post</h3>
            {emailHealthy
              ? <Badge className="bg-[hsl(var(--accent-lime))] text-[hsl(var(--accent-lime-foreground))]"><CheckCircle2 className="h-3 w-3 mr-1" />Sunn</Badge>
              : <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Sjekk</Badge>}
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Sendt</span><span className="font-medium">{stats.emailSent}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Feilet</span><span className={`font-medium ${stats.emailFailed > 0 ? "text-destructive" : ""}`}>{stats.emailFailed}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Dead-letter (DLQ)</span><span className={`font-medium ${stats.emailDlq > 0 ? "text-destructive" : ""}`}>{stats.emailDlq}</span></div>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <h3 className="font-semibold mb-1">📋 Mer kommer</h3>
        <p className="text-sm text-muted-foreground">
          Detaljerte feillogger, mislykkede meldinger med retry-knapp, og edge function-feil legges til i Leveranse 3.
        </p>
      </Card>
    </div>
  );
};

export default SuperSystemTab;