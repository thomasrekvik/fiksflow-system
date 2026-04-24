import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const ActivityLogTab = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => { fetchLogs(); }, []);

  const fetchLogs = async () => {
    const { data } = await supabase
      .from("activity_log")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    setLogs(data || []);
    setLoading(false);
  };

  const filtered = logs.filter(l =>
    l.action?.toLowerCase().includes(search.toLowerCase()) ||
    l.user_email?.toLowerCase().includes(search.toLowerCase()) ||
    l.table_name?.toLowerCase().includes(search.toLowerCase())
  );

  const exportCSV = () => {
    const headers = ["Tidspunkt", "Bruker", "Handling", "Tabell", "ID", "Detaljer"];
    const rows = filtered.map(l => [
      new Date(l.created_at).toLocaleString("nb-NO"),
      l.user_email || "",
      l.action,
      l.table_name || "",
      l.record_id || "",
      l.details ? JSON.stringify(l.details) : "",
    ]);
    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aktivitetslogg_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-10" placeholder="Søk i logg..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Button variant="outline" size="sm" onClick={exportCSV} className="gap-2">
          <Download className="h-4 w-4" /> Eksporter
        </Button>
      </div>

      {loading && <p className="text-center text-muted-foreground py-8">Laster...</p>}

      {!loading && filtered.length === 0 && (
        <p className="text-center text-muted-foreground py-8">Ingen aktivitet logget ennå.</p>
      )}

      <div className="space-y-2">
        {filtered.map(log => (
          <Card key={log.id}>
            <CardContent className="py-3 flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">{log.action}</Badge>
                  {log.table_name && <span className="text-xs text-muted-foreground">{log.table_name}</span>}
                </div>
                <p className="text-xs text-muted-foreground">
                  {log.user_email || "Ukjent"} · {new Date(log.created_at).toLocaleString("nb-NO")}
                </p>
              </div>
              {log.record_id && <span className="text-xs font-mono text-muted-foreground">{log.record_id.slice(0, 8)}</span>}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ActivityLogTab;
