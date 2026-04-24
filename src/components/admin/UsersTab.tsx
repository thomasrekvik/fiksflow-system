import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { UserPlus, Trash2, Phone } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type UserWithRole = {
  user_id: string;
  role: string;
  email?: string;
  display_name?: string;
  phone?: string;
};

const UsersTab = () => {
  const { toast } = useToast();
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ display_name: "", email: "", phone: "", password: "", role: "admin" as "admin" | "user" });

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    const { data: roles } = await supabase.from("user_roles").select("user_id, role");
    const { data: profiles } = await supabase.from("user_profiles").select("user_id, display_name, email, phone");

    const profileMap: Record<string, any> = {};
    (profiles || []).forEach(p => { profileMap[p.user_id] = p; });

    const merged = (roles || []).map(r => ({
      user_id: r.user_id,
      role: r.role,
      email: profileMap[r.user_id]?.email || "",
      display_name: profileMap[r.user_id]?.display_name || "",
      phone: profileMap[r.user_id]?.phone || "",
    }));

    setUsers(merged);
    setLoading(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.display_name || !form.email || !form.password) {
      toast({ title: "Feil", description: "Navn, e-post og passord er påkrevd", variant: "destructive" });
      return;
    }
    if (form.password.length < 8) {
      toast({ title: "Feil", description: "Passordet må være minst 8 tegn", variant: "destructive" });
      return;
    }

    setCreating(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-employee", {
        body: {
          email: form.email,
          password: form.password,
          display_name: form.display_name,
          phone: form.phone,
          role: form.role,
        },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      toast({ title: "Ansatt opprettet", description: `${form.display_name} kan nå logge inn med det tildelte passordet.` });
      setShowCreate(false);
      setForm({ display_name: "", email: "", phone: "", password: "", role: "admin" });
      fetchUsers();
    } catch (err: any) {
      toast({ title: "Feil", description: err.message, variant: "destructive" });
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteRole = async (userId: string) => {
    const { error } = await supabase.from("user_roles").delete().eq("user_id", userId);
    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Bruker fjernet" });
      fetchUsers();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{users.length} ansatte</p>
        <Button size="sm" onClick={() => setShowCreate(true)} className="gap-2">
          <UserPlus className="h-4 w-4" /> Ny ansatt
        </Button>
      </div>

      {loading && <p className="text-center text-muted-foreground py-8">Laster...</p>}

      <div className="space-y-3">
        {users.map(u => (
          <Card key={u.user_id}>
            <CardContent className="py-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{u.display_name || u.email || u.user_id.slice(0, 8)}</p>
                {u.email && <p className="text-xs text-muted-foreground">{u.email}</p>}
                {u.phone && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Phone className="h-3 w-3" /> {u.phone}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={u.role === "admin" ? "default" : "secondary"}>{u.role}</Badge>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-destructive h-8 w-8">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Fjern ansatt?</AlertDialogTitle>
                      <AlertDialogDescription>Denne ansatte mister tilgang til systemet.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Avbryt</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDeleteRole(u.user_id)}>Fjern</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent>
          <DialogHeader><DialogTitle>Opprett ny ansatt</DialogTitle></DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label>Navn *</Label>
              <Input value={form.display_name} onChange={e => setForm(f => ({ ...f, display_name: e.target.value }))} placeholder="Ola Nordmann" />
            </div>
            <div className="space-y-2">
              <Label>E-post *</Label>
              <Input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="ola@ifiks.no" />
            </div>
            <div className="space-y-2">
              <Label>Telefon</Label>
              <Input type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="12345678" />
            </div>
            <div className="space-y-2">
              <Label>Midlertidig passord *</Label>
              <Input type="text" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Minst 8 tegn" />
            </div>
            <div className="space-y-2">
              <Label>Rolle</Label>
              <Select value={form.role} onValueChange={(v: "admin" | "user") => setForm(f => ({ ...f, role: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="user">Bruker</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <p className="text-xs text-muted-foreground">Ansatte blir bedt om å endre passord ved første innlogging.</p>
            <Button type="submit" className="w-full" disabled={creating}>
              {creating ? "Oppretter..." : "Opprett ansatt"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UsersTab;
