import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { RefreshCw, Mail, CheckCircle2, XCircle, Clock, Ban } from "lucide-react";

interface EmailLog {
  id: string;
  message_id: string | null;
  template_name: string;
  recipient_email: string;
  status: string;
  error_message: string | null;
  created_at: string;
  metadata: any;
}

type RangeKey = "24h" | "7d" | "30d" | "all";

const SuperEmailsTab = () => {
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [range, setRange] = useState<RangeKey>("7d");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [templateFilter, setTemplateFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    const startDate = (() => {
      const d = new Date();
      if (range === "24h") d.setHours(d.getHours() - 24);
      else if (range === "7d") d.setDate(d.getDate() - 7);
      else if (range === "30d") d.setDate(d.getDate() - 30);
      else d.setFullYear(d.getFullYear() - 5);
      return d.toISOString();
    })();

    const { data, error } = await supabase
      .from("email_send_log")
      .select("*")
      .gte("created_at", startDate)
      .order("created_at", { ascending: false })
      .limit(2000);

    if (error) {
      setLogs([]);
      setError(error.message || "Kunne ikke hente e-postloggen.");
    } else if (data) {
      setLogs(data as EmailLog[]);
    }

    setLoading(false);
  };

  useEffect(() => { load(); }, [range]);

  // Deduplicate by message_id (keep latest)
  const dedupedLogs = useMemo(() => {
    const map = new Map<string, EmailLog>();
    for (const log of logs) {
      const key = log.message_id || log.id;
      if (!map.has(key)) map.set(key, log);
    }
    return Array.from(map.values());
  }, [logs]);

  const templates = useMemo(
    () => Array.from(new Set(dedupedLogs.map(l => l.template_name))).sort(),
    [dedupedLogs]
  );

  const filtered = useMemo(() => {
    return dedupedLogs.filter(l => {
      if (statusFilter !== "all" && l.status !== statusFilter) return false;
      if (templateFilter !== "all" && l.template_name !== templateFilter) return false;
      if (search && !l.recipient_email.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [dedupedLogs, statusFilter, templateFilter, search]);

  const stats = useMemo(() => {
    const s = { total: dedupedLogs.length, sent: 0, failed: 0, pending: 0, suppressed: 0 };
    for (const l of dedupedLogs) {
      if (l.status === "sent") s.sent++;
      else if (l.status === "dlq" || l.status === "failed" || l.status === "bounced") s.failed++;
      else if (l.status === "pending") s.pending++;
      else if (l.status === "suppressed" || l.status === "complained") s.suppressed++;
    }
    return s;
  }, [dedupedLogs]);

  const statusBadge = (status: string) => {
    const map: Record<string, { label: string; cls: string; icon: any }> = {
      sent: { label: "Sendt", cls: "bg-green-500/15 text-green-600 border-green-500/30", icon: CheckCircle2 },
      pending: { label: "Venter", cls: "bg-yellow-500/15 text-yellow-600 border-yellow-500/30", icon: Clock },
      dlq: { label: "Feilet", cls: "bg-destructive/15 text-destructive border-destructive/30", icon: XCircle },
      failed: { label: "Feilet", cls: "bg-destructive/15 text-destructive border-destructive/30", icon: XCircle },
      bounced: { label: "Bounce", cls: "bg-destructive/15 text-destructive border-destructive/30", icon: XCircle },
      suppressed: { label: "Blokkert", cls: "bg-muted text-muted-foreground border-border", icon: Ban },
      complained: { label: "Klage", cls: "bg-orange-500/15 text-orange-600 border-orange-500/30", icon: Ban },
    };
    const s = map[status] || { label: status, cls: "bg-muted text-muted-foreground border-border", icon: Mail };
    const Icon = s.icon;
    return (
      <Badge variant="outline" className={`${s.cls} gap-1`}>
        <Icon className="h-3 w-3" />{s.label}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">E-post</h1>
          <p className="text-sm text-muted-foreground">Logg over sendte og feilede e-poster</p>
        </div>
        <Button onClick={load} variant="outline" size="sm" disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
          Oppdater
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Card><CardContent className="pt-6"><div className="text-xs text-muted-foreground">Totalt</div><div className="text-2xl font-bold">{stats.total}</div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-xs text-muted-foreground">Sendt</div><div className="text-2xl font-bold text-green-600">{stats.sent}</div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-xs text-muted-foreground">Feilet</div><div className="text-2xl font-bold text-destructive">{stats.failed}</div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-xs text-muted-foreground">Venter</div><div className="text-2xl font-bold text-yellow-600">{stats.pending}</div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-xs text-muted-foreground">Blokkert</div><div className="text-2xl font-bold text-muted-foreground">{stats.suppressed}</div></CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Filter</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <Select value={range} onValueChange={(v) => setRange(v as RangeKey)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="24h">Siste 24 timer</SelectItem>
              <SelectItem value="7d">Siste 7 dager</SelectItem>
              <SelectItem value="30d">Siste 30 dager</SelectItem>
              <SelectItem value="all">Alle</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alle statuser</SelectItem>
              <SelectItem value="sent">Sendt</SelectItem>
              <SelectItem value="pending">Venter</SelectItem>
              <SelectItem value="dlq">Feilet (dlq)</SelectItem>
              <SelectItem value="bounced">Bounced</SelectItem>
              <SelectItem value="suppressed">Blokkert</SelectItem>
            </SelectContent>
          </Select>
          <Select value={templateFilter} onValueChange={setTemplateFilter}>
            <SelectTrigger><SelectValue placeholder="Mal" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alle maler</SelectItem>
              {templates.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <Input placeholder="Søk e-post..." value={search} onChange={e => setSearch(e.target.value)} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Logg ({filtered.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {error && (
            <div className="border-b border-border px-4 py-3 text-sm text-destructive bg-destructive/5">
              Kunne ikke laste e-postloggen: {error}
            </div>
          )}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tidspunkt</TableHead>
                  <TableHead>Mal</TableHead>
                  <TableHead>Mottaker</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Feilårsak</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">Laster...</TableCell></TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">Ingen e-poster funnet</TableCell></TableRow>
                ) : filtered.map(log => {
                  const isFailed = ["dlq", "failed", "bounced"].includes(log.status);
                  const isExpanded = expanded === log.id;
                  return (
                    <>
                      <TableRow
                        key={log.id}
                        className={isFailed ? "cursor-pointer hover:bg-destructive/5" : "cursor-pointer hover:bg-muted/50"}
                        onClick={() => setExpanded(isExpanded ? null : log.id)}
                      >
                        <TableCell className="text-xs whitespace-nowrap">
                          {new Date(log.created_at).toLocaleString("nb-NO")}
                        </TableCell>
                        <TableCell className="font-mono text-xs">{log.template_name}</TableCell>
                        <TableCell className="text-sm">{log.recipient_email}</TableCell>
                        <TableCell>{statusBadge(log.status)}</TableCell>
                        <TableCell className="text-xs text-destructive max-w-md truncate">
                          {log.error_message || (isFailed ? "(ingen detaljer)" : "—")}
                        </TableCell>
                      </TableRow>
                      {isExpanded && (
                        <TableRow key={log.id + "-detail"}>
                          <TableCell colSpan={5} className="bg-muted/30">
                            <div className="space-y-2 text-xs p-2">
                              <div><span className="font-semibold">Message ID:</span> <code>{log.message_id || "—"}</code></div>
                              {log.error_message && (
                                <div>
                                  <div className="font-semibold text-destructive mb-1">Feilmelding:</div>
                                  <pre className="bg-background border border-border rounded p-2 overflow-auto whitespace-pre-wrap">{log.error_message}</pre>
                                </div>
                              )}
                              {log.metadata && (
                                <div>
                                  <div className="font-semibold mb-1">Metadata:</div>
                                  <pre className="bg-background border border-border rounded p-2 overflow-auto">{JSON.stringify(log.metadata, null, 2)}</pre>
                                </div>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SuperEmailsTab;