import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Circle, X, Sparkles, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useCompany } from "@/hooks/use-company";
import type { AdminPage } from "./AdminSidebar";

interface Props {
  onNavigate: (page: AdminPage) => void;
}

type StepState = {
  id: string;
  label: string;
  description: string;
  page: AdminPage;
  done: boolean;
};

const OnboardingChecklist = ({ onNavigate }: Props) => {
  const { company, locations, refresh } = useCompany();
  const [steps, setSteps] = useState<StepState[]>([]);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!company) return;
    (async () => {
      const tenantId = company.id ? undefined : undefined; // RLS scopes automatisk
      const [hoursRes, usersRes, posRes] = await Promise.all([
        supabase.from("store_hours").select("id", { count: "exact", head: true }),
        supabase.from("user_profiles").select("id", { count: "exact", head: true }),
        supabase.from("pos_buttons").select("id", { count: "exact", head: true }),
      ]);
      const hasHours = (hoursRes.count ?? 0) > 0;
      const hasUsers = (usersRes.count ?? 0) > 1; // mer enn bare admin selv
      const hasPos = (posRes.count ?? 0) > 0;
      const hasCompanyInfo = !!(company.address && company.phone && company.org_number);
      const hasLocation = locations.length > 0;

      setSteps([
        { id: "company", label: "Bedriftsinformasjon", description: "Adresse, telefon og org.nr", page: "company", done: hasCompanyInfo },
        { id: "hours", label: "Åpningstider", description: "Når har dere åpent og tar imot bookinger", page: "store-hours", done: hasHours },
        { id: "locations", label: "Avdelinger", description: "Legg til minst én avdeling", page: "company", done: hasLocation },
        { id: "users", label: "Ansatte", description: "Inviter teknikere og medarbeidere", page: "users", done: hasUsers },
        { id: "pos", label: "POS-knapper", description: "Sett opp produkter for raskt salg", page: "company", done: hasPos },
      ]);
    })();
  }, [company, locations]);

  if (hidden || !company || company.onboarding_completed) return null;
  if (steps.length === 0) return null;

  const completed = steps.filter(s => s.done).length;
  const allDone = completed === steps.length;

  const dismiss = async () => {
    setHidden(true);
    await supabase.from("company_settings").update({ onboarding_completed: true } as any).eq("id", company.id);
    refresh();
  };

  return (
    <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-transparent shadow-lg">
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle>Kom i gang med {company.name}</CardTitle>
            <CardDescription>
              {allDone
                ? "Alt klart! Du kan lukke denne sjekklisten."
                : `${completed} av ${steps.length} steg fullført`}
            </CardDescription>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={dismiss} aria-label="Lukk">
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="h-2 w-full rounded-full bg-muted mb-4 overflow-hidden">
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${(completed / steps.length) * 100}%` }}
          />
        </div>
        <div className="space-y-2">
          {steps.map(step => (
            <button
              key={step.id}
              onClick={() => onNavigate(step.page)}
              className="w-full flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent transition-colors text-left group"
            >
              {step.done ? (
                <div className="h-6 w-6 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <Check className="h-4 w-4 text-primary-foreground" />
                </div>
              ) : (
                <Circle className="h-6 w-6 text-muted-foreground shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className={`font-medium text-sm ${step.done ? "line-through text-muted-foreground" : ""}`}>
                  {step.label}
                </div>
                <div className="text-xs text-muted-foreground">{step.description}</div>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          ))}
        </div>
        {allDone && (
          <Button className="w-full mt-4" onClick={dismiss}>
            Ferdig — skjul sjekklisten
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default OnboardingChecklist;