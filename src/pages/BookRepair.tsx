import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { DEVICE_TYPES } from "@/lib/constants";
import { useToast } from "@/hooks/use-toast";
import { useCompany } from "@/hooks/use-company";
import BookingImageUploader, { uploadBookingImages } from "@/components/BookingImageUploader";

const DAY_NAMES = ["Søndag", "Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag"];

type StoreHour = {
  day_of_week: number;
  open_time: string | null;
  close_time: string | null;
  is_closed: boolean;
};

const generateTimeSlots = (openTime: string, closeTime: string): string[] => {
  const slots: string[] = [];
  const [openH, openM] = openTime.split(":").map(Number);
  const [closeH, closeM] = closeTime.split(":").map(Number);
  let current = openH * 60 + openM;
  const end = closeH * 60 + closeM;
  while (current + 30 <= end) {
    const h = Math.floor(current / 60);
    const m = current % 60;
    slots.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
    current += 30;
  }
  return slots;
};

const getNext14Days = (): { date: Date; label: string; dayOfWeek: number }[] => {
  const days: { date: Date; label: string; dayOfWeek: number }[] = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    days.push({
      date: d,
      label: `${DAY_NAMES[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}`,
      dayOfWeek: d.getDay(),
    });
  }
  return days;
};

const BookRepair = () => {
  const { toast } = useToast();
  const { company, locations } = useCompany();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [storeHours, setStoreHours] = useState<StoreHour[]>([]);
  const [bookingImages, setBookingImages] = useState<File[]>([]);

  const [form, setForm] = useState({
    customer_name: "",
    phone_number: "",
    customer_email: "",
    device_type: "" as string,
    brand_model: "",
    problem_description: "",
    location: "",
    preferred_date: "",
    preferred_time_slot: "",
  });

  useEffect(() => {
    if (form.location) {
      supabase
        .from("store_hours")
        .select("day_of_week, open_time, close_time, is_closed")
        .eq("location", form.location)
        .then(({ data }) => {
          if (data && data.length > 0) {
            setStoreHours(data as StoreHour[]);
          } else {
            // Fallback: man-fre 09:00-17:00 hvis butikken ikke har konfigurert åpningstider
            const fallback: StoreHour[] = [0, 1, 2, 3, 4, 5, 6].map(d => ({
              day_of_week: d,
              open_time: d === 0 || d === 6 ? null : "09:00",
              close_time: d === 0 || d === 6 ? null : "17:00",
              is_closed: d === 0 || d === 6,
            }));
            setStoreHours(fallback);
          }
        });
      setForm(f => ({ ...f, preferred_date: "", preferred_time_slot: "" }));
    }
  }, [form.location]);

  const days = getNext14Days();
  const availableDays = days.filter(d => {
    const hour = storeHours.find(h => h.day_of_week === d.dayOfWeek);
    return hour && !hour.is_closed;
  });

  const selectedDayOfWeek = form.preferred_date
    ? days.find(d => d.label === form.preferred_date)?.dayOfWeek
    : null;
  const selectedDayHours =
    selectedDayOfWeek !== null
      ? storeHours.find(h => h.day_of_week === selectedDayOfWeek)
      : null;
  const timeSlots =
    selectedDayHours && selectedDayHours.open_time && selectedDayHours.close_time
      ? generateTimeSlots(selectedDayHours.open_time, selectedDayHours.close_time)
      : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customer_name || !form.phone_number || !form.device_type || !form.brand_model || !form.problem_description || !form.location || !form.preferred_date || !form.preferred_time_slot) {
      toast({ title: "Feil", description: "Vennligst fyll ut alle feltene inkludert ønsket tidspunkt.", variant: "destructive" });
      return;
    }

    const preferredTime = `${form.preferred_date} kl. ${form.preferred_time_slot}`;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("bookings")
        .insert({
          customer_name: form.customer_name,
          phone_number: form.phone_number,
          device_type: form.device_type,
          brand_model: form.brand_model,
          problem_description: form.problem_description,
          location: form.location,
          preferred_time: preferredTime,
          preferred_date: (() => {
            const d = days.find(x => x.label === form.preferred_date)?.date;
            return d ? d.toISOString().split("T")[0] : null;
          })(),
          preferred_time_slot: form.preferred_time_slot,
          language: (typeof navigator !== "undefined" && navigator.language?.toLowerCase().startsWith("en")) ? "en" : "nb",
          customer_email: form.customer_email.trim() || null,
        })
        .select("id")
        .single();

      if (error) throw error;
      if (data?.id && bookingImages.length > 0) {
        await uploadBookingImages(data.id, bookingImages);
      }
      setDone(true);
    } catch (err: any) {
      toast({ title: "Noe gikk galt", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-background px-4 overflow-hidden">
        <div className="app-mesh" />
        <div className="app-grid" />
        <div className="relative z-10 w-full max-w-md glass-card rounded-2xl shadow-elegant p-8 text-center space-y-6">
          <div className="mx-auto h-16 w-16 rounded-full bg-[hsl(var(--accent-lime))]/15 flex items-center justify-center ring-1 ring-[hsl(var(--accent-lime))]/40 shadow-lime-glow">
            <CheckCircle2 className="h-9 w-9 text-[hsl(var(--accent-lime))]" />
          </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-foreground">
                Bookingen din er registrert!
              </h2>
              <p className="text-muted-foreground">
                Vi ser frem til å se deg til avtalt tid. Du trenger ikke gjøre noe mer nå.
              </p>
              <p className="text-sm text-muted-foreground mt-4">
                Har du allerede levert inn en enhet? Da kan du spore den med referansenummeret du fikk.
              </p>
            </div>
            <div className="space-y-3 pt-2">
              <Link to="/" className="block">
                <Button variant="outline" className="w-full">Tilbake til forsiden</Button>
              </Link>
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-background px-4 py-8 overflow-hidden">
      <div className="app-mesh" />
      <div className="app-grid" />
      <div className="relative z-10 max-w-md mx-auto space-y-6">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Tilbake
        </Link>

        <div className="glass-card rounded-2xl shadow-elegant p-6 md:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight">Book tid for <span className="text-gradient-primary">reparasjon</span></h1>
            <p className="text-sm text-muted-foreground mt-1">Fyll ut skjemaet og vi tar kontakt for å bekrefte.</p>
          </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Fullt navn *</Label>
                <Input id="name" value={form.customer_name} onChange={e => setForm(f => ({ ...f, customer_name: e.target.value }))} placeholder="Ola Nordmann" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Telefonnummer *</Label>
                <Input id="phone" type="tel" value={form.phone_number} onChange={e => setForm(f => ({ ...f, phone_number: e.target.value }))} placeholder="412 34 567" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">E-post (valgfritt)</Label>
                <Input id="email" type="email" value={form.customer_email} onChange={e => setForm(f => ({ ...f, customer_email: e.target.value }))} placeholder="ola@eksempel.no" />
                <p className="text-xs text-muted-foreground">Vi sender deg en oppdatering når enheten er klar.</p>
              </div>

              <div className="space-y-2">
                <Label>Butikk *</Label>
                <Select value={form.location} onValueChange={v => setForm(f => ({ ...f, location: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Velg butikk" />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.map(loc => (
                      <SelectItem key={loc.id} value={loc.name}>{loc.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Enhetstype *</Label>
                <Select value={form.device_type} onValueChange={v => setForm(f => ({ ...f, device_type: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Velg enhetstype" />
                  </SelectTrigger>
                  <SelectContent>
                    {DEVICE_TYPES.map(d => (
                      <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="model">Merke/modell *</Label>
                <Input id="model" value={form.brand_model} onChange={e => setForm(f => ({ ...f, brand_model: e.target.value }))} placeholder="iPhone 15 Pro" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="desc">Beskrivelse av problem *</Label>
                <Textarea id="desc" value={form.problem_description} onChange={e => setForm(f => ({ ...f, problem_description: e.target.value }))} placeholder="Beskriv problemet med enheten din..." rows={4} />
              </div>

              <BookingImageUploader files={bookingImages} onChange={setBookingImages} />

              {form.location && availableDays.length > 0 && (
                <>
                  <div className="space-y-2">
                    <Label>Ønsket dag *</Label>
                    <Select value={form.preferred_date} onValueChange={v => setForm(f => ({ ...f, preferred_date: v, preferred_time_slot: "" }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Velg dag" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableDays.map(d => (
                          <SelectItem key={d.label} value={d.label}>{d.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {form.preferred_date && timeSlots.length > 0 && (
                    <div className="space-y-2">
                      <Label>Ønsket tidspunkt *</Label>
                      <Select value={form.preferred_time_slot} onValueChange={v => setForm(f => ({ ...f, preferred_time_slot: v }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Velg tidspunkt" />
                        </SelectTrigger>
                        <SelectContent>
                          {timeSlots.map(slot => (
                            <SelectItem key={slot} value={slot}>{slot}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </>
              )}

              <Button type="submit" variant="glow" className="w-full h-12 text-base" disabled={loading}>
                {loading ? "Sender..." : "Book tid"}
              </Button>
            </form>
        </div>

        {/* Privacy policy link */}
        {company?.privacy_policy_url && (
          <p className="text-center text-xs text-muted-foreground">
            Ved å sende inn godtar du vår{" "}
            <a href={company.privacy_policy_url} target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">
              personvernpolicy
            </a>.
          </p>
        )}
      </div>
    </div>
  );
};

export default BookRepair;
