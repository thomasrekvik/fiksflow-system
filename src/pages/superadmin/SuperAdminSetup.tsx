import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, ShieldCheck, Lock, Mail, User } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const SuperAdminSetup = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const check = async () => {
      const { data } = await supabase
        .from("user_roles")
        .select("id")
        .eq("role", "superadmin" as any)
        .limit(1);
      if (data && data.length > 0) {
        navigate("/superadmin/login");
        return;
      }
      setChecking(false);
    };
    check();
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 10) {
      toast({ title: "Passord for kort", description: "Minst 10 tegn", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("setup-first-superadmin", {
        body: { email, password, display_name: displayName },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);

      toast({ title: "Superadmin opprettet", description: "Du kan nå logge inn." });
      navigate("/superadmin/login");
    } catch (err: any) {
      toast({ title: "Oppretting feilet", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (checking) return null;

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background px-4 overflow-hidden">
      <div className="app-mesh" />
      <div className="app-grid" />
      <div className="relative z-10 w-full max-w-md space-y-6">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Tilbake
        </Link>

        <div className="glass-card rounded-2xl p-8 shadow-elegant">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-elegant mb-4">
              <ShieldCheck className="h-7 w-7 text-primary-foreground" strokeWidth={2.5} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Førstegangsoppsett</h1>
            <p className="text-sm text-muted-foreground mt-1">Opprett din superadmin-bruker (kun mulig én gang)</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Navn</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input value={displayName} onChange={e => setDisplayName(e.target.value)}
                  className="pl-10 h-11 bg-background/60 border-border" required />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">E-post</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  className="pl-10 h-11 bg-background/60 border-border" autoComplete="email" required />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Passord (min 10 tegn)</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input type="password" value={password} onChange={e => setPassword(e.target.value)}
                  className="pl-10 h-11 bg-background/60 border-border" autoComplete="new-password" minLength={10} required />
              </div>
            </div>
            <Button type="submit" className="w-full h-12 font-semibold tracking-wide" disabled={loading}>
              {loading ? "Oppretter..." : "Opprett superadmin"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminSetup;
