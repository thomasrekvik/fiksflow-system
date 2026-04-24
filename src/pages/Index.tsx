import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Search,
  Wrench,
  Smartphone,
  Battery,
  Monitor,
  Watch,
  Tablet,
  Shield,
  Users,
  Award,
  BadgeDollarSign,
  MapPin,
  Phone,
  Mail,
  Menu,
  X,
  Moon,
  Sun,
} from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import { useCompany } from "@/hooks/use-company";

import heroImage from "@/assets/hero-repair.jpg";
import { useState } from "react";

const services = [
  { icon: Smartphone, title: "Skjermreparasjon", desc: "Sprukket eller ødelagt skjerm? Vi fikser det raskt." },
  { icon: Battery, title: "Batteribytte", desc: "Dårlig batteritid? Få nytt batteri på kort tid." },
  { icon: Monitor, title: "PC-reparasjon", desc: "Problemer med laptop eller stasjonær? Vi hjelper." },
  { icon: Watch, title: "Smartklokke", desc: "Reparasjon av Apple Watch og andre smartklokker." },
  { icon: Tablet, title: "Nettbrett", desc: "iPad og andre nettbrett — skjerm, batteri og mer." },
  { icon: Smartphone, title: "Smarttelefon", desc: "iPhone, Samsung, og alle andre merker." },
];

const values = [
  { icon: Users, title: "Erfarne ansatte", desc: "Våre teknikere har lang erfaring med alle typer enheter." },
  { icon: Award, title: "Høy kvalitet på deler", desc: "Vi bruker kun kvalitetsdeler for langvarig resultat." },
  { icon: Shield, title: "Godkjente leverandører", desc: "Alle deler kommer fra sertifiserte leverandører." },
  { icon: BadgeDollarSign, title: "Rimelige priser", desc: "Konkurransedyktige priser uten å gå på kompromiss." },
];

const Index = () => {
  const { theme, toggleTheme } = useTheme();
  const { company, locations } = useCompany();
  const [menuOpen, setMenuOpen] = useState(false);
  const brandName = company?.name || "iFIKS";
  const brandTagline = company?.tagline || "Reparasjonsservice for alle enheter";
  const brandPhone = company?.phone || "459 43 333";
  const brandEmail = company?.email || "post@ifiks.net";
  const brandPhoneTel = brandPhone.replace(/\s/g, "");

  return (
    <div className="min-h-screen bg-background text-foreground scroll-smooth relative">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2 text-2xl font-bold text-primary">
            {company?.logo_url && (
              <img src={company.logo_url} alt={`${brandName} logo`} className="h-8 w-8 object-contain" />
            )}
            <span className="text-gradient-primary">{brandName}</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden items-center gap-3 md:flex">
            <a href="#tjenester" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Tjenester
            </a>
            <a href="#butikker" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Butikker
            </a>
            <a href="#om-oss" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Om oss
            </a>
            <a href="#kontakt" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Kontakt
            </a>
            <Link to="/bestill">
              <Button size="sm" variant="glow" className="gap-2">
                <Wrench className="h-4 w-4" />
                Book reparasjon
              </Button>
            </Link>
            <Link to="/spor">
              <Button size="sm" variant="outline" className="gap-2">
                <Search className="h-4 w-4" />
                Spor reparasjon
              </Button>
            </Link>
            <button
              onClick={toggleTheme}
              className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
              aria-label="Bytt tema"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              to="/admin/login"
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Ansatt
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            className="rounded-md p-2 text-muted-foreground md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile nav */}
        {menuOpen && (
          <div className="border-t bg-background px-4 py-4 md:hidden space-y-3">
            <Link to="/bestill" className="block" onClick={() => setMenuOpen(false)}>
              <Button size="sm" variant="glow" className="w-full gap-2">
                <Wrench className="h-4 w-4" />
                Book reparasjon
              </Button>
            </Link>
            <Link to="/spor" className="block" onClick={() => setMenuOpen(false)}>
              <Button size="sm" variant="outline" className="w-full gap-2">
                <Search className="h-4 w-4" />
                Spor reparasjon
              </Button>
            </Link>
            <a href="#tjenester" className="block text-sm text-muted-foreground" onClick={() => setMenuOpen(false)}>
              Våre tjenester
            </a>
            <a href="#butikker" className="block text-sm text-muted-foreground" onClick={() => setMenuOpen(false)}>
              Butikkene våre
            </a>
            <a href="#om-oss" className="block text-sm text-muted-foreground" onClick={() => setMenuOpen(false)}>
              Om oss
            </a>
            <a href="#kontakt" className="block text-sm text-muted-foreground" onClick={() => setMenuOpen(false)}>
              Kontakt oss
            </a>
            <div className="flex items-center justify-between">
              <Link
                to="/admin/login"
                className="text-xs text-muted-foreground"
                onClick={() => setMenuOpen(false)}
              >
                Ansatt? Logg inn
              </Link>
              <button onClick={toggleTheme} className="rounded-md p-2 text-muted-foreground">
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="relative flex items-center justify-center overflow-hidden py-24 sm:py-32 lg:py-40">
        <img
          src={heroImage}
          alt="Reparasjon av smarttelefon"
          className="absolute inset-0 h-full w-full object-cover"
          width={1920}
          height={1080}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/85 to-background/70" />
        <div className="absolute inset-0 bg-mesh opacity-90" />
        <div className="app-grid" />
        <div className="relative z-10 mx-auto max-w-3xl px-4 text-center space-y-6">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            <span className="text-gradient-primary">Reparer din enhet</span><br />
            <span className="text-foreground">— raskt og profesjonelt</span>
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-xl mx-auto">
            Få komplette vedlikeholds- og reparasjonstjenester for enheten din. Raskt, rimelig og profesjonelt.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/bestill">
              <Button size="lg" variant="glow" className="h-14 gap-3 text-lg px-8">
                <Wrench className="h-5 w-5" />
                Book reparasjon
              </Button>
            </Link>
            <Link to="/spor">
              <Button size="lg" variant="outline" className="h-14 gap-3 text-lg px-8">
                <Search className="h-5 w-5" />
                Spor reparasjon
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Hva kan du forvente */}
      <section className="py-16 sm:py-20 bg-muted/30 relative">
        <div className="absolute inset-0 bg-mesh opacity-30 pointer-events-none" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold tracking-tight text-foreground mb-12">
            Hva kan du forvente?
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((item) => (
              <Card key={item.title} className="text-center glass-card hover:border-[hsl(var(--accent-lime))]/40 transition-colors">
                <CardContent className="pt-8 pb-6 space-y-3">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[hsl(var(--accent-lime))]/15 ring-1 ring-[hsl(var(--accent-lime))]/30">
                    <item.icon className="h-7 w-7 text-[hsl(var(--accent-lime))]" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Tjenester */}
      <section id="tjenester" className="py-16 sm:py-20 scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold tracking-tight text-foreground mb-12">
            Våre tjenester
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((svc) => (
              <Card key={svc.title} className="group glass-card hover:border-[hsl(var(--accent-lime))]/40 hover:-translate-y-1 transition-all">
                <CardContent className="flex items-start gap-4 pt-6 pb-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <svc.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{svc.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{svc.desc}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Finn oss */}
      <section id="butikker" className="py-16 sm:py-20 bg-muted/30 scroll-mt-20 relative">
        <div className="absolute inset-0 bg-mesh opacity-30 pointer-events-none" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold tracking-tight text-foreground mb-12">
            Finn oss
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {locations.map(loc => (
              <Card key={loc.id} className="glass-card hover:border-[hsl(var(--accent-lime))]/40 transition-colors">
                <CardContent className="pt-6 pb-6 space-y-3">
                  <h3 className="font-bold text-foreground">{loc.name}</h3>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    {loc.address && (
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
                        <span>{[loc.address, loc.postal_code, loc.city].filter(Boolean).join(", ")}</span>
                      </div>
                    )}
                    {loc.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 shrink-0 text-primary" />
                        <a href={`tel:${loc.phone.replace(/\s/g, "")}`} className="hover:text-foreground transition-colors">
                          {loc.phone}
                        </a>
                      </div>
                    )}
                    {loc.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 shrink-0 text-primary" />
                        <a href={`mailto:${loc.email}`} className="hover:text-foreground transition-colors">
                          {loc.email}
                        </a>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Om oss */}
      <section id="om-oss" className="py-16 sm:py-20 scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold tracking-tight text-foreground mb-12">
            Om oss
          </h2>
          <div className="mx-auto max-w-3xl space-y-6 text-center">
            <p className="text-lg text-muted-foreground">
              {brandName} spesialiserer seg på reparasjon av smarttelefoner, nettbrett, PCer og smartklokker.
            </p>
            <p className="text-lg text-muted-foreground">
              Vårt team av erfarne teknikere bruker kun kvalitetsdeler fra sertifiserte leverandører, og vi tilbyr raske reparasjoner til konkurransedyktige priser. Hos oss får du alltid ærlig vurdering og god service.
            </p>
          </div>
        </div>
      </section>

      {/* Kontakt oss */}
      <section id="kontakt" className="py-16 sm:py-20 bg-muted/30 scroll-mt-20 relative">
        <div className="absolute inset-0 bg-mesh opacity-30 pointer-events-none" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold tracking-tight text-foreground mb-12">
            Kontakt oss
          </h2>
          <div className="grid gap-10 lg:grid-cols-2">
            {/* Kontaktskjema */}
            <Card className="glass-card">
              <CardContent className="pt-6 pb-6 space-y-4">
                <h3 className="text-lg font-semibold text-foreground">Send oss en melding</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1 block">Navn</label>
                    <input
                      type="text"
                      placeholder="Ditt navn"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1 block">E-post</label>
                    <input
                      type="email"
                      placeholder="din@epost.no"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1 block">Melding</label>
                    <textarea
                      rows={4}
                      placeholder="Hva kan vi hjelpe deg med?"
                      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                    />
                  </div>
                  <Button variant="glow" className="w-full gap-2">
                    <Mail className="h-4 w-4" />
                    Send melding
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Kontaktinfo */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">Direkte kontakt</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-primary" />
                  <a href={`tel:${brandPhoneTel}`} className="text-muted-foreground hover:text-foreground transition-colors">{brandPhone}</a>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-primary" />
                  <a href={`mailto:${brandEmail}`} className="text-muted-foreground hover:text-foreground transition-colors">{brandEmail}</a>
                </div>
              </div>
              <div className="pt-4 space-y-3">
                <h4 className="text-sm font-semibold text-foreground">Våre lokasjoner</h4>
                {locations.map(loc => (
                  <div key={loc.id} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
                    <div>
                      <span className="font-medium text-foreground">{loc.name}</span>
                      {loc.address && (<><br />{[loc.address, loc.postal_code, loc.city].filter(Boolean).join(", ")}</>)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20 relative">
        <div className="absolute inset-0 bg-mesh opacity-50 pointer-events-none" />
        <div className="relative mx-auto max-w-3xl px-4 text-center space-y-6">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            Bestill <span className="text-gradient-primary">reparasjon</span> i dag!
          </h2>
          <p className="text-muted-foreground text-lg">
            Rask og profesjonell reparasjon av mobiler, nettbrett, PCer og smartklokker.
          </p>
          <Link to="/bestill">
            <Button size="lg" variant="glow" className="h-14 gap-3 text-lg px-8">
              <Wrench className="h-5 w-5" />
              Book tid nå
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/30 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
            <div className="flex items-center gap-3">
              {company?.logo_url && (
                <img src={company.logo_url} alt={`${brandName} logo`} className="h-10 w-10 object-contain" />
              )}
              <div className="text-center sm:text-left">
                <p className="font-bold text-foreground">{brandName}</p>
                <p className="text-sm text-muted-foreground">{brandTagline}</p>
              </div>
            </div>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <a href={`tel:${brandPhoneTel}`} className="hover:text-foreground transition-colors">{brandPhone}</a>
              <a href={`mailto:${brandEmail}`} className="hover:text-foreground transition-colors">{brandEmail}</a>
            </div>
          </div>
          <div className="mt-6 text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} {brandName}. Alle rettigheter reservert.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
