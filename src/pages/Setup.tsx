import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, Plus, ArrowRight, ArrowLeft, Check, Building2, MapPin, UserCog, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useCompany } from "@/hooks/use-company";

type Step = 1 | 2 | 3;

const Setup = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { company, refresh } = useCompany();
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);

  // Step 1
  const [companyName, setCompanyName] = useState("");
  const [orgNumber, setOrgNumber] = useState("");
  const [vatNumber, setVatNumber] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("Norge");
  const [countryCode, setCountryCode] = useState("+47");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [currency, setCurrency] = useState("NOK");
  const [language, setLanguage] = useState("nb");
  const [timezone, setTimezone] = useState("Europe/Oslo");
  const [defaultVatRate, setDefaultVatRate] = useState<string>("25");
  const [dateFormat, setDateFormat] = useState("DD.MM.YYYY");
  const [tagline, setTagline] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);

  // Apply locale defaults when country changes
  const applyCountryDefaults = (c: string) => {
    setCountry(c);
    const map: Record<string, { lang: string; tz: string; vat: string; date: string; cur: string; cc: string }> = {
      "Norge":   { lang: "nb", tz: "Europe/Oslo",       vat: "25", date: "DD.MM.YYYY", cur: "NOK", cc: "+47" },
      "Sverige": { lang: "sv", tz: "Europe/Stockholm",  vat: "25", date: "YYYY-MM-DD", cur: "SEK", cc: "+46" },
      "Danmark": { lang: "da", tz: "Europe/Copenhagen", vat: "25", date: "DD-MM-YYYY", cur: "DKK", cc: "+45" },
      "Finland": { lang: "en", tz: "Europe/Helsinki",   vat: "24", date: "DD.MM.YYYY", cur: "EUR", cc: "+358" },
      "Tyskland":{ lang: "de", tz: "Europe/Berlin",     vat: "19", date: "DD.MM.YYYY", cur: "EUR", cc: "+49" },
      "Storbritannia": { lang: "en", tz: "Europe/London", vat: "20", date: "DD/MM/YYYY", cur: "GBP", cc: "+44" },
      "USA":     { lang: "en", tz: "America/New_York",  vat: "0",  date: "MM/DD/YYYY", cur: "USD", cc: "+1" },
    };
    const d = map[c];
    if (d) {
      setLanguage(d.lang); setTimezone(d.tz); setDefaultVatRate(d.vat);
      setDateFormat(d.date); setCurrency(d.cur); setCountryCode(d.cc);
    }
  };

  // Step 2
  type LocDraft = { name: string; address: string; postal_code: string; city: string; country_code: string; phone: string; email: string };
  const [locations, setLocations] = useState<LocDraft[]>([
    { name: "", address: "", postal_code: "", city: "", country_code: "+47", phone: "", email: "" },
  ]);

  // Step 3
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");

  useEffect(() => {
    // If setup already completed, send to login
    (async () => {
      const { data } = await supabase.from("company_settings").select("setup_completed").maybeSingle();
      if (data?.setup_completed) {
        navigate("/admin/login", { replace: true });
      }
      setCheckingStatus(false);
    })();
  }, [navigate]);

  const handleStep1 = async () => {
    if (!companyName.trim()) {
      toast({ title: "Bedriftsnavn er påkrevd", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      let logo_url: string | null = null;
      if (logoFile) {
        const ext = logoFile.name.split(".").pop();
        const path = `logo-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage.from("company-assets").upload(path, logoFile, { upsert: true });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from("company-assets").getPublicUrl(path);
        logo_url = pub.publicUrl;
      }

      // Upsert into the singleton row (one already exists from migration seed)
      const { data: existing } = await supabase.from("company_settings").select("id").maybeSingle();
      const payload = {
        name: companyName.trim(),
        org_number: orgNumber.trim() || null,
        vat_number: vatNumber.trim() || null,
        address: address.trim() || null,
        postal_code: postalCode.trim() || null,
        city: city.trim() || null,
        country: country.trim() || null,
        country_code: countryCode.trim() || "+47",
        phone: phone.trim() || null,
        email: email.trim() || null,
        website: website.trim() || null,
        bank_account: bankAccount.trim() || null,
        currency: currency.trim() || "NOK",
        language,
        timezone,
        default_vat_rate: Number(defaultVatRate) || 0,
        date_format: dateFormat,
        tagline: tagline.trim() || null,
        ...(logo_url ? { logo_url } : {}),
      };

      if (existing) {
        const { error } = await supabase.from("company_settings").update(payload).eq("id", existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("company_settings").insert({ ...payload, setup_completed: false });
        if (error) throw error;
      }
      await refresh();
      setStep(2);
    } catch (e: any) {
      toast({ title: "Kunne ikke lagre bedriftsinfo", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleStep2 = async () => {
    const valid = locations.filter(l => l.name.trim());
    if (valid.length === 0) {
      toast({ title: "Du må legge til minst én avdeling", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      // Replace existing seed locations with the user's choices
      await supabase.from("locations").delete().neq("id", "00000000-0000-0000-0000-000000000000");
      const rows = valid.map((l, i) => ({
        name: l.name.trim(),
        address: l.address.trim() || null,
        postal_code: l.postal_code.trim() || null,
        city: l.city.trim() || null,
        country_code: l.country_code.trim() || "+47",
        phone: l.phone.trim() || null,
        email: l.email.trim() || null,
        sort_order: i + 1,
      }));
      const { error } = await supabase.from("locations").insert(rows);
      if (error) throw error;
      await refresh();
      setStep(3);
    } catch (e: any) {
      toast({ title: "Kunne ikke lagre avdelinger", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleStep3 = async () => {
    if (!adminName.trim() || !adminEmail.trim() || adminPassword.length < 6) {
      toast({ title: "Fyll ut alle felt (min. 6 tegn passord)", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("setup-first-admin", {
        body: { email: adminEmail.trim(), password: adminPassword, display_name: adminName.trim() },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);

      // Auto sign-in the new admin
      await supabase.auth.signInWithPassword({ email: adminEmail.trim(), password: adminPassword });
      toast({ title: "Oppsett fullført!", description: "Velkommen til ditt nye system." });
      await refresh();
      navigate("/admin");
    } catch (e: any) {
      toast({ title: "Kunne ikke opprette admin", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (checkingStatus) {
    return <div className="min-h-screen flex items-center justify-center">Laster...</div>;
  }

  return (
    <div className="relative min-h-screen bg-background flex items-center justify-center p-4 overflow-hidden">
      <div className="app-mesh" />
      <div className="app-grid" />
      <div className="relative z-10 w-full max-w-2xl space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Velkommen til <span className="text-gradient-primary">ditt nye verksted</span></h1>
          <p className="text-muted-foreground">La oss sette opp systemet for bedriften din</p>
        </div>

        <div className="flex items-center justify-center gap-2">
          {[1, 2, 3].map(n => (
            <div key={n} className="flex items-center gap-2">
              <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step > n ? "bg-[hsl(var(--accent-lime))] text-[hsl(var(--accent-lime-foreground))]"
                : step === n ? "bg-gradient-accent text-[hsl(var(--accent-lime-foreground))] ring-4 ring-[hsl(var(--accent-lime))]/20 shadow-lime-glow"
                : "bg-muted text-muted-foreground"
              }`}>
                {step > n ? <Check className="h-4 w-4" /> : n}
              </div>
              {n < 3 && <div className={`h-0.5 w-8 ${step > n ? "bg-[hsl(var(--accent-lime))]" : "bg-muted"}`} />}
            </div>
          ))}
        </div>

        <Card>
          {step === 1 && (
            <>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Building2 className="h-5 w-5" /> Bedriftsinformasjon</CardTitle>
                <CardDescription>Grunnleggende info om bedriften din</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="cname">Bedriftsnavn *</Label>
                    <Input id="cname" value={companyName} onChange={e => setCompanyName(e.target.value)} placeholder="Min Verksted AS" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="org">Organisasjonsnummer</Label>
                    <Input id="org" value={orgNumber} onChange={e => setOrgNumber(e.target.value)} placeholder="123 456 789" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tagline">Slogan / kort beskrivelse</Label>
                  <Input id="tagline" value={tagline} onChange={e => setTagline(e.target.value)} placeholder="F.eks. Din lokale mobilreparatør" />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="vat">MVA-nummer</Label>
                    <Input id="vat" value={vatNumber} onChange={e => setVatNumber(e.target.value)} placeholder="NO 123 456 789 MVA" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bank">Bankkonto</Label>
                    <Input id="bank" value={bankAccount} onChange={e => setBankAccount(e.target.value)} placeholder="1234 56 78901" />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="cemail">E-post</Label>
                    <Input id="cemail" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="post@bedrift.no" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="web">Nettside</Label>
                    <Input id="web" value={website} onChange={e => setWebsite(e.target.value)} placeholder="www.bedrift.no" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Telefon</Label>
                  <div className="flex gap-2">
                    <select
                      value={countryCode}
                      onChange={e => setCountryCode(e.target.value)}
                      className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="+47">🇳🇴 +47</option>
                      <option value="+46">🇸🇪 +46</option>
                      <option value="+45">🇩🇰 +45</option>
                      <option value="+358">🇫🇮 +358</option>
                      <option value="+44">🇬🇧 +44</option>
                      <option value="+49">🇩🇪 +49</option>
                      <option value="+33">🇫🇷 +33</option>
                      <option value="+34">🇪🇸 +34</option>
                      <option value="+39">🇮🇹 +39</option>
                      <option value="+31">🇳🇱 +31</option>
                      <option value="+1">🇺🇸 +1</option>
                    </select>
                    <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="123 45 678" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="caddr">Gateadresse</Label>
                  <Input id="caddr" value={address} onChange={e => setAddress(e.target.value)} placeholder="Storgata 1" />
                </div>
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-4 space-y-2">
                    <Label htmlFor="cpost">Postnummer</Label>
                    <Input id="cpost" value={postalCode} onChange={e => setPostalCode(e.target.value)} placeholder="0123" />
                  </div>
                  <div className="col-span-4 space-y-2">
                    <Label htmlFor="ccity">Poststed</Label>
                    <Input id="ccity" value={city} onChange={e => setCity(e.target.value)} placeholder="Oslo" />
                  </div>
                  <div className="col-span-4 space-y-2">
                    <Label htmlFor="ccountry">Land</Label>
                    <select
                      id="ccountry"
                      value={country}
                      onChange={e => applyCountryDefaults(e.target.value)}
                      className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="Norge">🇳🇴 Norge</option>
                      <option value="Sverige">🇸🇪 Sverige</option>
                      <option value="Danmark">🇩🇰 Danmark</option>
                      <option value="Finland">🇫🇮 Finland</option>
                      <option value="Tyskland">🇩🇪 Tyskland</option>
                      <option value="Storbritannia">🇬🇧 Storbritannia</option>
                      <option value="USA">🇺🇸 USA</option>
                    </select>
                  </div>
                </div>

                <div className="border-t pt-4 space-y-4">
                  <h3 className="font-semibold text-sm">Lokalisering</h3>
                  <p className="text-xs text-muted-foreground -mt-3">Forhåndsutfylt basert på land. Endre hvis nødvendig.</p>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="lang">Språk</Label>
                      <select id="lang" value={language} onChange={e => setLanguage(e.target.value)}
                        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                        <option value="nb">Norsk (Bokmål)</option>
                        <option value="sv">Svenska</option>
                        <option value="da">Dansk</option>
                        <option value="en">English</option>
                        <option value="de">Deutsch</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tz">Tidssone</Label>
                      <select id="tz" value={timezone} onChange={e => setTimezone(e.target.value)}
                        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                        <option value="Europe/Oslo">Europe/Oslo</option>
                        <option value="Europe/Stockholm">Europe/Stockholm</option>
                        <option value="Europe/Copenhagen">Europe/Copenhagen</option>
                        <option value="Europe/Helsinki">Europe/Helsinki</option>
                        <option value="Europe/Berlin">Europe/Berlin</option>
                        <option value="Europe/London">Europe/London</option>
                        <option value="America/New_York">America/New_York</option>
                        <option value="America/Los_Angeles">America/Los_Angeles</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="vatrate">Standard MVA-sats (%)</Label>
                      <Input id="vatrate" type="number" step="0.01" value={defaultVatRate} onChange={e => setDefaultVatRate(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dfmt">Datoformat</Label>
                      <select id="dfmt" value={dateFormat} onChange={e => setDateFormat(e.target.value)}
                        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                        <option value="DD.MM.YYYY">DD.MM.YYYY (31.12.2025)</option>
                        <option value="DD-MM-YYYY">DD-MM-YYYY (31-12-2025)</option>
                        <option value="DD/MM/YYYY">DD/MM/YYYY (31/12/2025)</option>
                        <option value="MM/DD/YYYY">MM/DD/YYYY (12/31/2025)</option>
                        <option value="YYYY-MM-DD">YYYY-MM-DD (2025-12-31)</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cur">Valuta</Label>
                      <select
                        id="cur"
                        value={currency}
                        onChange={e => setCurrency(e.target.value)}
                        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                      >
                        <option value="NOK">NOK – Norske kroner</option>
                        <option value="SEK">SEK – Svenske kroner</option>
                        <option value="DKK">DKK – Danske kroner</option>
                        <option value="EUR">EUR – Euro</option>
                        <option value="USD">USD – US Dollar</option>
                        <option value="GBP">GBP – Britiske pund</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4 space-y-4">
                  <h3 className="font-semibold text-sm">Logo</h3>
                  <div className="space-y-2">
                    <Label htmlFor="logo">Last opp logo</Label>
                    <Input id="logo" type="file" accept="image/*" onChange={e => setLogoFile(e.target.files?.[0] || null)} />
                    {logoFile && <p className="text-xs text-muted-foreground truncate">{logoFile.name}</p>}
                    <p className="text-xs text-muted-foreground">Vises i sidemenyen og på offentlige sider.</p>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button onClick={handleStep1} disabled={loading} variant="glow" className="gap-2">
                    {loading ? "Lagrer..." : "Neste"} <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </>
          )}

          {step === 2 && (
            <>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><MapPin className="h-5 w-5" /> Avdelinger</CardTitle>
                <CardDescription>Legg til alle avdelinger / lokasjoner. Du kan endre dette senere.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {locations.map((loc, i) => {
                  const update = (patch: Partial<LocDraft>) => {
                    const next = [...locations]; next[i] = { ...loc, ...patch }; setLocations(next);
                  };
                  return (
                    <div key={i} className="space-y-3 p-3 border rounded-lg">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 grid md:grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <Label className="text-xs">Navn *</Label>
                            <Input value={loc.name} onChange={e => update({ name: e.target.value })} placeholder="Avdeling Sentrum" />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">E-post</Label>
                            <Input type="email" value={loc.email} onChange={e => update({ email: e.target.value })} placeholder="avdeling@bedrift.no" />
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => {
                          if (locations.length > 1) setLocations(locations.filter((_, j) => j !== i));
                        }} disabled={locations.length === 1} className="mt-5">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">Telefon</Label>
                        <div className="flex gap-2">
                          <select
                            value={loc.country_code}
                            onChange={e => update({ country_code: e.target.value })}
                            className="h-10 rounded-md border border-input bg-background px-2 text-sm"
                          >
                            <option value="+47">🇳🇴 +47</option>
                            <option value="+46">🇸🇪 +46</option>
                            <option value="+45">🇩🇰 +45</option>
                            <option value="+358">🇫🇮 +358</option>
                            <option value="+44">🇬🇧 +44</option>
                            <option value="+49">🇩🇪 +49</option>
                            <option value="+1">🇺🇸 +1</option>
                          </select>
                          <Input value={loc.phone} onChange={e => update({ phone: e.target.value })} placeholder="123 45 678" />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">Gateadresse</Label>
                        <Input value={loc.address} onChange={e => update({ address: e.target.value })} placeholder="Storgata 1" />
                      </div>
                      <div className="grid grid-cols-12 gap-2">
                        <div className="col-span-4 space-y-1">
                          <Label className="text-xs">Postnummer</Label>
                          <Input value={loc.postal_code} onChange={e => update({ postal_code: e.target.value })} placeholder="0123" />
                        </div>
                        <div className="col-span-8 space-y-1">
                          <Label className="text-xs">Poststed</Label>
                          <Input value={loc.city} onChange={e => update({ city: e.target.value })} placeholder="Oslo" />
                        </div>
                      </div>
                    </div>
                  );
                })}
                <Button variant="outline" onClick={() => setLocations([...locations, { name: "", address: "", postal_code: "", city: "", country_code: "+47", phone: "", email: "" }])} className="gap-2 w-full">
                  <Plus className="h-4 w-4" /> Legg til avdeling
                </Button>
                <div className="flex justify-between">
                  <Button variant="outline" onClick={() => setStep(1)} className="gap-2"><ArrowLeft className="h-4 w-4" /> Tilbake</Button>
                  <Button onClick={handleStep2} disabled={loading} variant="glow" className="gap-2">
                    {loading ? "Lagrer..." : "Neste"} <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </>
          )}

          {step === 3 && (
            <>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><UserCog className="h-5 w-5" /> Administrator-konto</CardTitle>
                <CardDescription>Den første brukeren med full tilgang til systemet</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="aname">Fullt navn *</Label>
                  <Input id="aname" value={adminName} onChange={e => setAdminName(e.target.value)} placeholder="Ola Nordmann" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="aemail">E-post *</Label>
                  <Input id="aemail" type="email" value={adminEmail} onChange={e => setAdminEmail(e.target.value)} placeholder="admin@bedrift.no" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="apass">Passord * (min. 6 tegn)</Label>
                  <Input id="apass" type="password" value={adminPassword} onChange={e => setAdminPassword(e.target.value)} />
                </div>
                <div className="flex justify-between">
                  <Button variant="outline" onClick={() => setStep(2)} className="gap-2"><ArrowLeft className="h-4 w-4" /> Tilbake</Button>
                  <Button onClick={handleStep3} disabled={loading} variant="glow" className="gap-2">
                    {loading ? "Oppretter..." : "Fullfør oppsett"} <Check className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </>
          )}
        </Card>
      </div>
    </div>
  );
};

export default Setup;
