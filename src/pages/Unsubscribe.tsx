import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

type State = "loading" | "valid" | "already" | "invalid" | "submitting" | "success" | "error";

const Unsubscribe = () => {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [state, setState] = useState<State>("loading");
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
  const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

  useEffect(() => {
    if (!token) { setState("invalid"); return; }
    const validate = async () => {
      try {
        const res = await fetch(
          `${supabaseUrl}/functions/v1/handle-email-unsubscribe?token=${encodeURIComponent(token)}`,
          { headers: { apikey: supabaseKey } }
        );
        const json = await res.json();
        if (json.valid) setState("valid");
        else if (json.reason === "already_unsubscribed") setState("already");
        else setState("invalid");
      } catch {
        setState("error");
      }
    };
    validate();
  }, [token, supabaseUrl, supabaseKey]);

  const handleConfirm = async () => {
    setState("submitting");
    try {
      const res = await fetch(
        `${supabaseUrl}/functions/v1/handle-email-unsubscribe`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", apikey: supabaseKey },
          body: JSON.stringify({ token }),
        }
      );
      const json = await res.json();
      if (json.success || json.reason === "already_unsubscribed") setState("success");
      else setState("error");
    } catch {
      setState("error");
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background px-4 overflow-hidden">
      <div className="app-mesh" />
      <div className="app-grid" />
      <div className="relative z-10 w-full max-w-md glass-card rounded-2xl shadow-elegant p-8 text-center space-y-6">
        {state === "loading" && (
          <>
            <Loader2 className="h-10 w-10 animate-spin mx-auto text-muted-foreground" />
            <p className="text-muted-foreground">Bekrefter lenken…</p>
          </>
        )}
        {state === "valid" && (
          <>
            <h1 className="text-2xl font-bold">Avmeld fra e-poster</h1>
            <p className="text-muted-foreground">
              Bekreft at du ikke lenger ønsker å motta e-poster fra oss.
            </p>
            <Button onClick={handleConfirm} className="w-full">Bekreft avmelding</Button>
          </>
        )}
        {state === "submitting" && (
          <>
            <Loader2 className="h-10 w-10 animate-spin mx-auto text-muted-foreground" />
            <p className="text-muted-foreground">Avmelder…</p>
          </>
        )}
        {state === "success" && (
          <>
            <CheckCircle2 className="h-12 w-12 mx-auto text-[hsl(var(--accent-lime))]" />
            <h1 className="text-2xl font-bold">Du er avmeldt</h1>
            <p className="text-muted-foreground">
              Du vil ikke lenger motta e-poster fra denne tjenesten.
            </p>
            <Link to="/"><Button variant="outline" className="w-full">Til forsiden</Button></Link>
          </>
        )}
        {state === "already" && (
          <>
            <CheckCircle2 className="h-12 w-12 mx-auto text-muted-foreground" />
            <h1 className="text-2xl font-bold">Allerede avmeldt</h1>
            <p className="text-muted-foreground">Denne e-postadressen er allerede avmeldt.</p>
            <Link to="/"><Button variant="outline" className="w-full">Til forsiden</Button></Link>
          </>
        )}
        {(state === "invalid" || state === "error") && (
          <>
            <AlertCircle className="h-12 w-12 mx-auto text-destructive" />
            <h1 className="text-2xl font-bold">Lenken er ikke gyldig</h1>
            <p className="text-muted-foreground">
              Avmeldingslenken er ugyldig eller utløpt. Kontakt oss hvis du fortsatt ønsker å avmelde deg.
            </p>
            <Link to="/"><Button variant="outline" className="w-full">Til forsiden</Button></Link>
          </>
        )}
      </div>
    </div>
  );
};

export default Unsubscribe;
