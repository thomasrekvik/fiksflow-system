import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface SuperUser {
  id: string;
  user_id: string;
  email: string | null;
  display_name: string | null;
}

const SuperUsersTab = () => {
  const { toast } = useToast();
  const [users, setUsers] = useState<SuperUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [creating, setCreating] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    setCurrentUserId(user?.id ?? null);

    const { data: roles } = await supabase
      .from("user_roles")
      .select("id, user_id")
      .eq("role", "superadmin" as any);
    if (!roles) { setUsers([]); setLoading(false); return; }

    const userIds = roles.map(r => r.user_id);
    const { data: profiles } = await supabase
      .from("user_profiles")
      .select("user_id, email, display_name")
      .in("user_id", userIds);

    const merged = roles.map(r => {
      const p = profiles?.find(p => p.user_id === r.user_id);
      return { id: r.id, user_id: r.user_id, email: p?.email ?? null, display_name: p?.display_name ?? null };
    });
    setUsers(merged);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 10) {
      toast({ title: "Passord for kort", description: "Minst 10 tegn", variant: "destructive" });
      return;
    }
    setCreating(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-superadmin", {
        body: { email, password, display_name: name },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      toast({ title: "Superadmin opprettet", description: email });
      setOpen(false); setEmail(""); setName(""); setPassword("");
      load();
    } catch (err: any) {
      toast({ title: "Feilet", description: err.message, variant: "destructive" });
    } finally { setCreating(false); }
  };

  const handleRemove = async (roleId: string, userId: string) => {
    if (userId === currentUserId) {
      toast({ title: "Kan ikke fjerne deg selv", variant: "destructive" });
      return;
    }
    if (!confirm("Fjerne superadmin-tilgang for denne brukeren?")) return;
    const { error } = await supabase.from("user_roles").delete().eq("id", roleId);
    if (error) {
      toast({ title: "Feilet", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Tilgang fjernet" });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Superadmin-brukere</h1>
          <p className="text-sm text-muted-foreground mt-1">Administrer hvem som har plattformtilgang</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" />Ny superadmin</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Opprett superadmin</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2"><Label>Navn</Label><Input value={name} onChange={e => setName(e.target.value)} required /></div>
              <div className="space-y-2"><Label>E-post</Label><Input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></div>
              <div className="space-y-2"><Label>Passord (min 10 tegn)</Label><Input type="password" value={password} onChange={e => setPassword(e.target.value)} minLength={10} required /></div>
              <Button type="submit" className="w-full" disabled={creating}>{creating ? "Oppretter..." : "Opprett"}</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="divide-y divide-border">
        {loading ? (
          <div className="p-6 text-sm text-muted-foreground">Laster...</div>
        ) : users.length === 0 ? (
          <div className="p-6 text-sm text-muted-foreground">Ingen superadmins funnet.</div>
        ) : users.map(u => (
          <div key={u.id} className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                <ShieldCheck className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <div className="font-medium flex items-center gap-2">
                  {u.display_name || "Uten navn"}
                  {u.user_id === currentUserId && <Badge variant="secondary" className="text-[10px]">Deg</Badge>}
                </div>
                <div className="text-xs text-muted-foreground">{u.email}</div>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={() => handleRemove(u.id, u.user_id)} disabled={u.user_id === currentUserId}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}
      </Card>
    </div>
  );
};

export default SuperUsersTab;
