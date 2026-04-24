import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { STATUS_LABELS } from "@/lib/constants";

const CustomerHistoryTab = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);

    const { data } = await supabase
      .from("repairs")
      .select("*")
      .or(`customer_name.ilike.%${query}%,phone_number.ilike.%${query}%`)
      .order("created_at", { ascending: false });

    setResults(data || []);
    setLoading(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-10"
            placeholder="Søk etter kundenavn eller telefonnummer..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSearch()}
          />
        </div>
        <Button onClick={handleSearch} disabled={loading} className="shrink-0">
          Søk
        </Button>
      </div>

      {loading && <p className="text-center text-muted-foreground py-8">Søker...</p>}

      {!loading && searched && results.length === 0 && (
        <div className="text-center py-12 space-y-2">
          <Users className="h-12 w-12 text-muted-foreground mx-auto" />
          <p className="text-muted-foreground">Ingen reparasjoner funnet for denne kunden.</p>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">{results.length} reparasjon(er) funnet på tvers av alle avdelinger</p>
          {results.map(r => (
            <Card key={r.id}>
              <CardContent className="py-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-sm">{r.reference_number}</span>
                      <Badge variant={r.status >= 5 ? "default" : "secondary"} className="text-xs">
                        {STATUS_LABELS[r.status]}
                      </Badge>
                    </div>
                    <p className="text-sm">{r.customer_name} — {r.brand_model}</p>
                    <p className="text-xs text-muted-foreground">{r.problem_description}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <Badge variant="outline" className="text-xs">{r.location}</Badge>
                    <p className="text-xs text-muted-foreground mt-1">{new Date(r.created_at).toLocaleDateString("nb-NO")}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomerHistoryTab;
