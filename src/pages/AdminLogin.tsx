import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Zap, Lock, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { userHasRole } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { useActiveLocation } from "@/hooks/use-active-location";
import { useCompany } from "@/hooks/use-company";

const AdminLogin = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { slug } = useParams<{ slug?: string }>();
  const { setActiveLocation } = useActiveLocation();
  const { company } = useCompany();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [tenantId, setTenantId] = useState<string | null>(null);
  const [tenantName, setTenantName] = useState<string | null>(null);
  const [slugChecked, setSlugChecked] = useState(false);

  useEffect(() => {
    const loadTenant = async () => {
      if (!slug) { setSlugChecked(true); return; }
      const { data } = await supabase
        .from("tenants")
        .select("id, name")
        .eq("slug", slug)
        .maybeSingle();
      if (data) {
        setTenantId(data.id);
        setTenantName(data.name);
      }
      setSlugChecked(true);
    };
    loadTenant();
  }, [slug]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug || !tenantId) {
      toast({
        title: "Ugyldig innloggingsadresse",
        description: "Bruk lenken til din bedrift (fiksflow.no/dittfirma) for å logge inn.",
        variant: "destructive",
      });
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Ingen bruker funnet");

      const isAdmin = await userHasRole(user.id, "admin");
      if (!isAdmin) {
        await supabase.auth.signOut();
        throw new Error("Du har ikke tilgang til administrasjonspanelet.");
      }

      // Check if password change is required
      const { data: profile } = await supabase
        .from("user_profiles")
        .select("force_password_change, tenant_id")
        .eq("user_id", user.id)
        .maybeSingle();

      // Verify the user belongs to the tenant in the URL
      if (profile?.tenant_id !== tenantId) {
        await supabase.auth.signOut();
        throw new Error("Denne brukeren tilhører ikke denne bedriften.");
      }

      if (profile?.force_password_change) {
        navigate(`/${slug}/change-password`);
        return;
      }

      // Default to "Alle avdelinger" — bruker kan endre i header-velger.
      // Hopper over avdelingsvelger for raskere innlogging.
      setActiveLocation("all");

      navigate(`/${slug}/app`);
    } catch (err: any) {
      toast({ title: "Innlogging feilet", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (slugChecked && (!slug || !tenantId)) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-background px-4 overflow-hidden">
        <div className="app-mesh" />
        <div className="app-grid" />
        <div className="relative z-10 w-full max-w-md space-y-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Tilbake til forsiden
          </Link>
          <div className="glass-card rounded-2xl p-8 shadow-elegant text-center space-y-3">
            <h1 className="text-2xl font-bold tracking-tight">Ugyldig innloggingsadresse</h1>
            <p className="text-sm text-muted-foreground">
              Innlogging er kun tilgjengelig via din bedrifts unike lenke
              (f.eks. <span className="text-foreground font-medium">fiksflow.no/dittfirma</span>).
              Kontakt administrator hvis du ikke kjenner lenken.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background px-4 overflow-hidden">
      <div className="app-mesh" />
      <div className="app-grid" />
      <div className="relative z-10 w-full max-w-md space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Tilbake
        </Link>

        <div className="glass-card rounded-2xl p-8 shadow-elegant">
          <div className="flex flex-col items-center text-center mb-8">
            {company?.logo_url ? (
              <img
                src={company.logo_url}
                alt={company.name}
                className="h-14 w-14 rounded-xl object-contain bg-card p-1.5 ring-1 ring-border mb-4"
              />
            ) : (
              <div className="h-14 w-14 rounded-xl bg-gradient-accent flex items-center justify-center shadow-lime-glow mb-4">
                <Zap className="h-7 w-7 text-[hsl(var(--accent-lime-foreground))]" strokeWidth={2.5} />
              </div>
            )}
            <h1 className="text-2xl font-bold tracking-tight">
              Velkommen{company?.name ? <> til <span className="text-gradient-primary">{company.name}</span></> : ""}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">Logg inn for å fortsette til administrasjonspanelet</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                E-post
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="ansatt@bedrift.no"
                  className="pl-10 h-11 bg-background/60 border-border focus-visible:ring-[hsl(var(--accent-lime))]"
                  autoComplete="email"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Passord
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="pl-10 h-11 bg-background/60 border-border focus-visible:ring-[hsl(var(--accent-lime))]"
                  autoComplete="current-password"
                />
              </div>
            </div>
            <Button
              type="submit"
              className="w-full h-12 btn-glow font-semibold tracking-wide"
              disabled={loading}
            >
              {loading ? "Logger inn..." : "Logg inn"}
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          Sikret med kryptert tilkobling · Kun for autoriserte brukere
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;
