import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Trash2, Plus, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getCurrentUserTenantId } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { useCompany, type Location } from "@/hooks/use-company";

const COUNTRY_CODES = [
  { code: "+47", label: "🇳🇴 +47" },
  { code: "+46", label: "🇸🇪 +46" },
  { code: "+45", label: "🇩🇰 +45" },
  { code: "+358", label: "🇫🇮 +358" },
  { code: "+44", label: "🇬🇧 +44" },
  { code: "+49", label: "🇩🇪 +49" },
  { code: "+33", label: "🇫🇷 +33" },
  { code: "+34", label: "🇪🇸 +34" },
  { code: "+39", label: "🇮🇹 +39" },
  { code: "+31", label: "🇳🇱 +31" },
  { code: "+1", label: "🇺🇸 +1" },
];

const CURRENCIES = ["NOK", "SEK", "DKK", "EUR", "USD", "GBP"];

const PLAN_LIMITS: Record<string, number> = {
  solo: 1,
  business: 5,
};
const planLimit = (plan: string | null | undefined) => PLAN_LIMITS[plan ?? "solo"] ?? 1;

const CompanySettingsTab = () => {
  const { company, locations, refresh } = useCompany();
  const { toast } = useToast();
  const [tenantPlan, setTenantPlan] = useState<string>("solo");

  useEffect(() => {
    (async () => {
      const tenantId = await getCurrentUserTenantId();
      if (!tenantId) return;
      const { data: t } = await supabase.from("tenants").select("plan").eq("id", tenantId).maybeSingle();
      if (t?.plan) setTenantPlan(t.plan);
    })();
  }, []);

  const [name, setName] = useState("");
  const [orgNumber, setOrgNumber] = useState("");
  const [vatNumber, setVatNumber] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("Norge");
  const [countryCode, setCountryCode] = useState("+47");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [currency, setCurrency] = useState("NOK");
  const [invoiceFooter, setInvoiceFooter] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [savingCompany, setSavingCompany] = useState(false);

  const [tagline, setTagline] = useState("");
  const [language, setLanguage] = useState("nb");
  const [timezone, setTimezone] = useState("Europe/Oslo");
  const [defaultVatRate, setDefaultVatRate] = useState<string>("25");
  const [dateFormat, setDateFormat] = useState("DD.MM.YYYY");
  const [repairNumberPrefix, setRepairNumberPrefix] = useState("");
  const [defaultWarrantyDays, setDefaultWarrantyDays] = useState<string>("90");
  const [repairTerms, setRepairTerms] = useState("");
  const [privacyPolicyUrl, setPrivacyPolicyUrl] = useState("");
  const [smsSenderName, setSmsSenderName] = useState("");
  const [notifyBySms, setNotifyBySms] = useState(false);
  const [notifyByEmail, setNotifyByEmail] = useState(true);

  const [billingMode, setBillingMode] = useState<"consolidated" | "per_location">("consolidated");
  const [billingEmail, setBillingEmail] = useState("");
  const [billingAddress, setBillingAddress] = useState("");
  const [billingPostalCode, setBillingPostalCode] = useState("");
  const [billingCity, setBillingCity] = useState("");

  const [editLocations, setEditLocations] = useState<Location[]>([]);
  const [savingLocs, setSavingLocs] = useState(false);

  useEffect(() => {
    if (company) {
      const c = company as any;
      setName(company.name);
      setOrgNumber(company.org_number || "");
      setVatNumber(c.vat_number || "");
      setBankAccount(c.bank_account || "");
      setAddress(company.address || "");
      setPostalCode(c.postal_code || "");
      setCity(c.city || "");
      setCountry(c.country || "Norge");
      setCountryCode(c.country_code || "+47");
      setPhone(company.phone || "");
      setEmail(company.email || "");
      setWebsite(c.website || "");
      setCurrency(c.currency || "NOK");
      setInvoiceFooter(c.invoice_footer || "");
      setTagline(c.tagline || "");
      setLanguage(c.language || "nb");
      setTimezone(c.timezone || "Europe/Oslo");
      setDefaultVatRate(String(c.default_vat_rate ?? "25"));
      setDateFormat(c.date_format || "DD.MM.YYYY");
      setRepairNumberPrefix(c.repair_number_prefix || "");
      setDefaultWarrantyDays(String(c.default_warranty_days ?? "90"));
      setRepairTerms(c.repair_terms || "");
      setPrivacyPolicyUrl(c.privacy_policy_url || "");
      setSmsSenderName(c.sms_sender_name || "");
      setNotifyBySms(!!c.notify_by_sms);
      setNotifyByEmail(c.notify_by_email !== false);
      setLogoUrl(company.logo_url);
      setBillingMode((c.billing_mode === "per_location" ? "per_location" : "consolidated"));
      setBillingEmail(c.billing_email || "");
      setBillingAddress(c.billing_address || "");
      setBillingPostalCode(c.billing_postal_code || "");
      setBillingCity(c.billing_city || "");
    }
  }, [company]);

  useEffect(() => { setEditLocations(locations); }, [locations]);

  const saveCompany = async () => {
    if (!company) return;
    setSavingCompany(true);
    try {
      let new_logo_url = logoUrl;
      if (logoFile) {
        const ext = logoFile.name.split(".").pop();
        const path = `logo-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage.from("company-assets").upload(path, logoFile, { upsert: true });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from("company-assets").getPublicUrl(path);
        new_logo_url = pub.publicUrl;
      }
      const { error } = await supabase.from("company_settings").update({
        name: name.trim(),
        org_number: orgNumber.trim() || null,
        vat_number: vatNumber.trim() || null,
        bank_account: bankAccount.trim() || null,
        address: address.trim() || null,
        postal_code: postalCode.trim() || null,
        city: city.trim() || null,
        country: country.trim() || null,
        country_code: countryCode.trim() || "+47",
        phone: phone.trim() || null,
        email: email.trim() || null,
        website: website.trim() || null,
        currency: currency.trim() || "NOK",
        invoice_footer: invoiceFooter.trim() || null,
        tagline: tagline.trim() || null,
        language,
        timezone,
        default_vat_rate: Number(defaultVatRate) || 0,
        date_format: dateFormat,
        repair_number_prefix: repairNumberPrefix.trim() || null,
        default_warranty_days: Number(defaultWarrantyDays) || 90,
        repair_terms: repairTerms.trim() || null,
        privacy_policy_url: privacyPolicyUrl.trim() || null,
        sms_sender_name: smsSenderName.trim() || null,
        notify_by_sms: notifyBySms,
        notify_by_email: notifyByEmail,
        logo_url: new_logo_url,
        billing_mode: billingMode,
        billing_email: billingEmail.trim() || null,
        billing_address: billingAddress.trim() || null,
        billing_postal_code: billingPostalCode.trim() || null,
        billing_city: billingCity.trim() || null,
      } as any).eq("id", company.id);
      if (error) throw error;
      setLogoFile(null);
      await refresh();
      toast({ title: "Bedriftsinfo lagret" });
    } catch (e: any) {
      toast({ title: "Kunne ikke lagre", description: e.message, variant: "destructive" });
    } finally {
      setSavingCompany(false);
    }
  };

  const addLocation = () => {
    const limit = planLimit(tenantPlan);
    const activeCount = editLocations.filter(l => l.is_active).length;
    if (activeCount >= limit) {
      toast({
        title: `Grensen for ${tenantPlan}-pakken er nådd`,
        description: `Din pakke tillater maks ${limit} avdeling${limit === 1 ? "" : "er"}. Oppgrader for å legge til flere.`,
        variant: "destructive",
      });
      return;
    }
    setEditLocations([
      ...editLocations,
      { id: `new-${Date.now()}`, name: "", address: null, phone: null, sort_order: editLocations.length + 1, is_active: true } as Location,
    ]);
  };

  const removeLocation = async (loc: Location) => {
    if (loc.id.startsWith("new-")) {
      setEditLocations(editLocations.filter(l => l.id !== loc.id));
      return;
    }
    if (!confirm(`Slette avdelingen "${loc.name}"? Dette kan ikke angres.`)) return;
    const { error } = await supabase.from("locations").delete().eq("id", loc.id);
    if (error) {
      toast({ title: "Kunne ikke slette", description: error.message, variant: "destructive" });
      return;
    }
    await refresh();
    toast({ title: "Avdeling slettet" });
  };

  const updateLoc = (i: number, patch: Partial<Location & { postal_code: string; city: string; country_code: string; email: string }>) => {
    const next = [...editLocations]; next[i] = { ...editLocations[i], ...patch } as Location; setEditLocations(next);
  };

  const saveLocations = async () => {
    const limit = planLimit(tenantPlan);
    const activeToSave = editLocations.filter(l => l.name.trim() && l.is_active).length;
    if (activeToSave > limit) {
      toast({
        title: `For mange avdelinger for ${tenantPlan}-pakken`,
        description: `Din pakke tillater maks ${limit}. Du har ${activeToSave} aktive. Deaktiver eller slett noen, eller oppgrader pakken.`,
        variant: "destructive",
      });
      return;
    }
    setSavingLocs(true);
    try {
      for (const loc of editLocations) {
        if (!loc.name.trim()) continue;
        const l = loc as any;
        const payload: any = {
          name: loc.name.trim(),
          address: loc.address || null,
          postal_code: l.postal_code || null,
          city: l.city || null,
          country_code: l.country_code || "+47",
          phone: loc.phone || null,
          email: l.email || null,
          sort_order: loc.sort_order,
          is_active: loc.is_active,
        };
        if (loc.id.startsWith("new-")) {
          const { error } = await supabase.from("locations").insert(payload);
          if (error) throw error;
        } else {
          const { error } = await supabase.from("locations").update(payload).eq("id", loc.id);
          if (error) throw error;
        }
      }
      await refresh();
      toast({ title: "Avdelinger lagret" });
    } catch (e: any) {
      toast({ title: "Kunne ikke lagre", description: e.message, variant: "destructive" });
    } finally {
      setSavingLocs(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Bedriftsinformasjon</CardTitle>
          <CardDescription>Vises på offentlige sider, kvitteringer og e-post</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cname">Bedriftsnavn *</Label>
              <Input id="cname" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="org">Organisasjonsnummer</Label>
              <Input id="org" value={orgNumber} onChange={e => setOrgNumber(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tagline">Slogan / kort beskrivelse</Label>
            <Input id="tagline" value={tagline} onChange={e => setTagline(e.target.value)} placeholder="F.eks. Din lokale mobilreparatør" />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="vat">MVA-nummer</Label>
              <Input id="vat" value={vatNumber} onChange={e => setVatNumber(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bank">Bankkonto</Label>
              <Input id="bank" value={bankAccount} onChange={e => setBankAccount(e.target.value)} />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cemail">E-post</Label>
              <Input id="cemail" type="email" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="web">Nettside</Label>
              <Input id="web" value={website} onChange={e => setWebsite(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Telefon</Label>
            <div className="flex gap-2">
              <select value={countryCode} onChange={e => setCountryCode(e.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm">
                {COUNTRY_CODES.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}
              </select>
              <Input value={phone} onChange={e => setPhone(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="caddr">Gateadresse</Label>
            <Input id="caddr" value={address} onChange={e => setAddress(e.target.value)} />
          </div>
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-4 space-y-2">
              <Label htmlFor="cpost">Postnummer</Label>
              <Input id="cpost" value={postalCode} onChange={e => setPostalCode(e.target.value)} />
            </div>
            <div className="col-span-4 space-y-2">
              <Label htmlFor="ccity">Poststed</Label>
              <Input id="ccity" value={city} onChange={e => setCity(e.target.value)} />
            </div>
            <div className="col-span-4 space-y-2">
              <Label htmlFor="ccountry">Land</Label>
              <Input id="ccountry" value={country} onChange={e => setCountry(e.target.value)} />
            </div>
          </div>

          <Separator />

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cur">Valuta</Label>
              <select id="cur" value={currency} onChange={e => setCurrency(e.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="logo">Logo</Label>
              <div className="flex items-center gap-2">
                {logoUrl && !logoFile && <img src={logoUrl} alt="Logo" className="h-10 w-10 rounded object-contain bg-muted p-1 flex-shrink-0" />}
                <Input id="logo" type="file" accept="image/*" onChange={e => setLogoFile(e.target.files?.[0] || null)} />
              </div>
              {logoFile && <p className="text-xs text-muted-foreground truncate">Ny: {logoFile.name}</p>}
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="font-semibold text-sm">Lokalisering</h3>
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
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="vatrate">Standard MVA-sats (%)</Label>
                <Input id="vatrate" type="number" step="0.01" value={defaultVatRate} onChange={e => setDefaultVatRate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dfmt">Datoformat</Label>
                <select id="dfmt" value={dateFormat} onChange={e => setDateFormat(e.target.value)}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="DD.MM.YYYY">DD.MM.YYYY</option>
                  <option value="DD-MM-YYYY">DD-MM-YYYY</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="font-semibold text-sm">Reparasjon</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="rprefix">Reparasjonsnummer-prefix</Label>
                <Input id="rprefix" value={repairNumberPrefix} onChange={e => setRepairNumberPrefix(e.target.value)} placeholder="F.eks. REP-" />
                <p className="text-xs text-muted-foreground">Vises foran 5-sifret referansenummer.</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="warr">Standard garantitid (dager)</Label>
                <Input id="warr" type="number" value={defaultWarrantyDays} onChange={e => setDefaultWarrantyDays(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="rterms">Standard reparasjonsvilkår</Label>
              <Textarea id="rterms" value={repairTerms} onChange={e => setRepairTerms(e.target.value)}
                placeholder="Vises på kvittering når kunden leverer inn enhet. F.eks. ansvarsbegrensning, oppbevaring etter ferdig reparasjon, etc." rows={4} />
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="font-semibold text-sm">Varsling til kunde ved statusendring</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <Label htmlFor="nemail">E-post</Label>
                  <p className="text-xs text-muted-foreground">Send statusoppdateringer på e-post</p>
                </div>
                <Switch id="nemail" checked={notifyByEmail} onCheckedChange={setNotifyByEmail} />
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <Label htmlFor="nsms">SMS</Label>
                  <p className="text-xs text-muted-foreground">
                    Send statusoppdateringer på SMS · <span className="font-medium text-foreground">1,50 kr / SMS</span> faktureres månedlig
                  </p>
                </div>
                <Switch id="nsms" checked={notifyBySms} onCheckedChange={setNotifyBySms} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="smsname">SMS-avsendernavn</Label>
              <Input id="smsname" value={smsSenderName} onChange={e => setSmsSenderName(e.target.value)} maxLength={11} placeholder="Maks 11 tegn" />
              <p className="text-xs text-muted-foreground">Vises som avsender i SMS. Maks 11 tegn (kun bokstaver/tall).</p>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="privacy">Lenke til personvernpolicy</Label>
            <Input id="privacy" type="url" value={privacyPolicyUrl} onChange={e => setPrivacyPolicyUrl(e.target.value)} placeholder="https://bedrift.no/personvern" />
            <p className="text-xs text-muted-foreground">Påkrevd i EU/EØS når kunder bestiller online.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="footer">Fotnote til faktura/kvittering</Label>
            <Textarea id="footer" value={invoiceFooter} onChange={e => setInvoiceFooter(e.target.value)}
              placeholder="F.eks. takk for handelen, returbetingelser, etc." rows={3} />
          </div>

          <Separator />

          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold">Fakturering fra plattformen</h3>
              <p className="text-xs text-muted-foreground">Hvordan SMS-fakturaer fra plattformen leveres til bedriften</p>
            </div>
            <div className="grid md:grid-cols-2 gap-3">
              <button type="button" onClick={() => setBillingMode("consolidated")}
                className={`text-left p-4 rounded-lg border transition-colors ${billingMode === "consolidated" ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"}`}>
                <div className="font-medium text-sm">Samlet faktura</div>
                <div className="text-xs text-muted-foreground mt-1">Én månedlig faktura til hovedkontor med totalt SMS-forbruk</div>
              </button>
              <button type="button" onClick={() => setBillingMode("per_location")}
                className={`text-left p-4 rounded-lg border transition-colors ${billingMode === "per_location" ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"}`}>
                <div className="font-medium text-sm">Per avdeling</div>
                <div className="text-xs text-muted-foreground mt-1">Egen faktura per avdeling, kostnaden fordeles likt</div>
              </button>
            </div>
            <div className="space-y-2">
              <Label htmlFor="bemail">Fakturaadresse (e-post)</Label>
              <Input id="bemail" type="email" value={billingEmail} onChange={e => setBillingEmail(e.target.value)} placeholder="faktura@bedrift.no" />
            </div>
            <div className="grid md:grid-cols-3 gap-3">
              <div className="space-y-2 md:col-span-1">
                <Label htmlFor="baddr">Faktura-adresse</Label>
                <Input id="baddr" value={billingAddress} onChange={e => setBillingAddress(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bpc">Postnr</Label>
                <Input id="bpc" value={billingPostalCode} onChange={e => setBillingPostalCode(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bcity">Sted</Label>
                <Input id="bcity" value={billingCity} onChange={e => setBillingCity(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={saveCompany} disabled={savingCompany} className="gap-2">
              <Save className="h-4 w-4" /> {savingCompany ? "Lagrer..." : "Lagre bedriftsinfo"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Avdelinger</CardTitle>
          <CardDescription>Administrer alle lokasjoner / avdelinger</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {editLocations.map((loc, i) => {
            const l = loc as any;
            return (
              <div key={loc.id} className="space-y-3 p-3 border rounded-lg">
                <div className="grid md:grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Navn *</Label>
                    <Input value={loc.name} onChange={e => updateLoc(i, { name: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">E-post</Label>
                    <Input type="email" value={l.email || ""} onChange={e => updateLoc(i, { email: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Telefon</Label>
                    <div className="flex gap-1">
                      <select value={l.country_code || "+47"} onChange={e => updateLoc(i, { country_code: e.target.value })}
                        className="h-10 rounded-md border border-input bg-background px-1 text-xs">
                        {COUNTRY_CODES.map(c => <option key={c.code} value={c.code}>{c.code}</option>)}
                      </select>
                      <Input value={loc.phone || ""} onChange={e => updateLoc(i, { phone: e.target.value })} />
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Gateadresse</Label>
                  <Input value={loc.address || ""} onChange={e => updateLoc(i, { address: e.target.value })} />
                </div>
                <div className="grid grid-cols-12 gap-2">
                  <div className="col-span-3 space-y-1">
                    <Label className="text-xs">Postnummer</Label>
                    <Input value={l.postal_code || ""} onChange={e => updateLoc(i, { postal_code: e.target.value })} />
                  </div>
                  <div className="col-span-5 space-y-1">
                    <Label className="text-xs">Poststed</Label>
                    <Input value={l.city || ""} onChange={e => updateLoc(i, { city: e.target.value })} />
                  </div>
                  <div className="col-span-2 space-y-1">
                    <Label className="text-xs">Rekkefølge</Label>
                    <Input type="number" value={loc.sort_order} onChange={e => updateLoc(i, { sort_order: Number(e.target.value) })} />
                  </div>
                  <div className="col-span-1 space-y-1">
                    <Label className="text-xs">Aktiv</Label>
                    <div className="h-10 flex items-center">
                      <Switch checked={loc.is_active} onCheckedChange={v => updateLoc(i, { is_active: v })} />
                    </div>
                  </div>
                  <div className="col-span-1 flex items-end justify-end">
                    <Button variant="ghost" size="icon" onClick={() => removeLocation(loc)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
          <div className="flex flex-col md:flex-row gap-2 justify-between">
            <Button variant="outline" onClick={addLocation} className="gap-2">
              <Plus className="h-4 w-4" /> Legg til avdeling
            </Button>
            <Button onClick={saveLocations} disabled={savingLocs} className="gap-2">
              <Save className="h-4 w-4" /> {savingLocs ? "Lagrer..." : "Lagre alle endringer"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Merk: Hvis du endrer navnet på en avdeling som allerede har reparasjoner, vil eksisterende reparasjoner fortsatt vise det gamle navnet.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default CompanySettingsTab;
