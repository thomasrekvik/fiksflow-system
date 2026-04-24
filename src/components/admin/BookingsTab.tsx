import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Search, CalendarCheck, ArrowRightCircle, Trash2, Calendar as CalendarIcon, List, X as XIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface BookingsTabProps {
  selectedLocation: string;
}

type Booking = {
  id: string;
  customer_name: string;
  phone_number: string;
  device_type: string;
  brand_model: string;
  problem_description: string;
  preferred_time: string | null;
  location: string;
  status: string;
  converted_repair_id: string | null;
  cancellation_reason: string | null;
  created_at: string;
};

type BookingImage = { id: string; file_path: string; file_name: string };

type DateRange = "today" | "tomorrow" | "week" | "2weeks" | "month";

const BookingsTab = ({ selectedLocation }: BookingsTabProps) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [converting, setConverting] = useState<string | null>(null);
  const [view, setView] = useState<"list" | "calendar">("calendar");
  const [dateRange, setDateRange] = useState<DateRange>("week");
  const [cancelBooking, setCancelBooking] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [detailBooking, setDetailBooking] = useState<Booking | null>(null);
  const [detailImages, setDetailImages] = useState<BookingImage[]>([]);
  const [convertBooking, setConvertBooking] = useState<Booking | null>(null);
  const [warrantyType, setWarrantyType] = useState<string>("");
  const [warrantyDays, setWarrantyDays] = useState<string>("");
  const [convertImei, setConvertImei] = useState<string>("");
  const [convertImeiUnreadable, setConvertImeiUnreadable] = useState(false);
  const [convertPasscode, setConvertPasscode] = useState<string>("");
  const { toast } = useToast();

  useEffect(() => { fetchBookings(); }, [selectedLocation]);

  useEffect(() => {
    if (!detailBooking) { setDetailImages([]); return; }
    supabase.from("booking_images").select("id, file_path, file_name")
      .eq("booking_id", detailBooking.id).then(({ data }) => setDetailImages((data as any) || []));
  }, [detailBooking]);

  const getBookingImageUrl = (path: string) =>
    supabase.storage.from("booking-images").getPublicUrl(path).data.publicUrl;

  const formatBookingTime = (b: Booking) => {
    if (!b.preferred_time) return "Ingen tid valgt";
    return b.preferred_time;
  };

  const fetchBookings = async () => {
    let query = supabase.from("bookings").select("*").order("created_at", { ascending: false });
    if (selectedLocation !== "all") query = query.eq("location", selectedLocation);
    const { data } = await query;
    if (data) setBookings(data as Booking[]);
    setLoading(false);
  };

  const openConvertDialog = (booking: Booking) => {
    setConvertBooking(booking);
    setWarrantyType("");
    setWarrantyDays("");
    setConvertImei("");
    setConvertImeiUnreadable(false);
    setConvertPasscode("");
  };

  const confirmConvert = async () => {
    if (!convertBooking) return;
    setConverting(convertBooking.id);
    try {
      const { data, error } = await supabase.from("repairs").insert({
        customer_name: convertBooking.customer_name, phone_number: convertBooking.phone_number,
        customer_email: (convertBooking as any).customer_email || null,
        language: (convertBooking as any).language || 'nb',
        device_type: convertBooking.device_type as any, brand_model: convertBooking.brand_model,
        problem_description: convertBooking.problem_description, location: convertBooking.location as any,
        preferred_time: convertBooking.preferred_time, reference_number: "temp",
        imei: convertImeiUnreadable ? null : (convertImei.trim() || null),
        imei_unreadable: convertImeiUnreadable,
        device_passcode: convertPasscode.trim() || null,
        warranty_type: warrantyType.trim() || null,
        warranty_days: warrantyDays ? parseInt(warrantyDays) : null,
      } as any).select("id, reference_number").single();
      if (error) throw error;
      await supabase.from("bookings").update({ status: "converted", converted_repair_id: data.id }).eq("id", convertBooking.id);
      toast({ title: "Ordre opprettet", description: `Ref: ${data.reference_number}` });
      setConvertBooking(null);
      setWarrantyType("");
      setWarrantyDays("");
      setConvertImei("");
      setConvertImeiUnreadable(false);
      setConvertPasscode("");
      fetchBookings();
    } catch (err: any) {
      toast({ title: "Feil", description: err.message, variant: "destructive" });
    } finally {
      setConverting(null);
    }
  };

  const handleCancel = async () => {
    if (!cancelBooking) return;
    const { error } = await supabase.from("bookings").update({
      status: "cancelled",
      cancellation_reason: cancelReason || null,
    }).eq("id", cancelBooking.id);
    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Booking kansellert" });
      fetchBookings();
    }
    setCancelBooking(null);
    setCancelReason("");
  };

  const deleteBooking = async (id: string) => {
    const { error } = await supabase.from("bookings").delete().eq("id", id);
    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Booking slettet" });
      fetchBookings();
    }
  };

  const filtered = bookings.filter(b =>
    b.customer_name.toLowerCase().includes(search.toLowerCase()) ||
    b.phone_number.includes(search) ||
    (b.preferred_time && b.preferred_time.toLowerCase().includes(search.toLowerCase()))
  );

  const statusBadge = (booking: Booking) => {
    switch (booking.status) {
      case "pending": return <Badge variant="outline" className="text-xs">Venter</Badge>;
      case "converted": return <Badge className="text-xs bg-green-600">Konvertert til ordre</Badge>;
      case "cancelled": return <Badge variant="destructive" className="text-xs">Kansellert</Badge>;
      default: return <Badge variant="secondary" className="text-xs">{booking.status}</Badge>;
    }
  };

  // Date range helpers
  const getDateRange = (): { start: Date; end: Date } => {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    switch (dateRange) {
      case "today":
        return { start: startOfDay, end: new Date(startOfDay.getTime() + 86400000) };
      case "tomorrow": {
        const tomorrow = new Date(startOfDay.getTime() + 86400000);
        return { start: tomorrow, end: new Date(tomorrow.getTime() + 86400000) };
      }
      case "week":
        return { start: startOfDay, end: new Date(startOfDay.getTime() + 7 * 86400000) };
      case "2weeks":
        return { start: startOfDay, end: new Date(startOfDay.getTime() + 14 * 86400000) };
      case "month": {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        return { start: monthStart, end: new Date(monthEnd.getTime() + 86400000) };
      }
    }
  };

  const getCalendarDays = (): Date[] => {
    const { start, end } = getDateRange();
    const days: Date[] = [];
    const current = new Date(start);

    // For month view, start from Monday of the first week
    if (dateRange === "month") {
      const day = current.getDay();
      current.setDate(current.getDate() - (day === 0 ? 6 : day - 1));
    }

    while (current < end || (dateRange === "month" && days.length % 7 !== 0)) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
      if (days.length > 42) break; // Safety
    }
    // Pad to full week for month view
    if (dateRange === "month") {
      while (days.length % 7 !== 0) {
        days.push(new Date(current));
        current.setDate(current.getDate() + 1);
      }
    }
    return days;
  };

  const getBookingsForDate = (date: Date) => {
    const dateStr = date.toISOString().split("T")[0];
    return filtered.filter(b => {
      if (b.preferred_time && b.preferred_time.includes(dateStr)) return true;
      return b.created_at.startsWith(dateStr);
    });
  };

  const dayNames = ["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"];
  const rangeButtons: { key: DateRange; label: string }[] = [
    { key: "today", label: "I DAG" },
    { key: "tomorrow", label: "I MORGEN" },
    { key: "week", label: "7 DAGER" },
    { key: "2weeks", label: "14 DAGER" },
    { key: "month", label: "MÅNED" },
  ];

  const calendarDays = getCalendarDays();
  const now = new Date();
  const currentMonth = now.getMonth();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-10" placeholder="Søk bookinger..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex items-center border rounded-lg">
          <Button variant={view === "list" ? "secondary" : "ghost"} size="sm" onClick={() => setView("list")} className="rounded-r-none">
            <List className="h-4 w-4" />
          </Button>
          <Button variant={view === "calendar" ? "secondary" : "ghost"} size="sm" onClick={() => setView("calendar")} className="rounded-l-none">
            <CalendarIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Date range buttons for calendar view */}
      {view === "calendar" && (
        <div className="flex gap-2 flex-wrap">
          {rangeButtons.map(rb => (
            <Button
              key={rb.key}
              variant={dateRange === rb.key ? "default" : "outline"}
              size="sm"
              onClick={() => setDateRange(rb.key)}
              className="text-xs"
            >
              {rb.label}
            </Button>
          ))}
        </div>
      )}

      {loading && <p className="text-center text-muted-foreground py-8">Laster...</p>}

      {!loading && view === "calendar" && (
        <div>
          {/* Day name headers */}
          {(dateRange === "week" || dateRange === "2weeks" || dateRange === "month") && (
            <div className="grid grid-cols-7 gap-2 mb-1">
              {dayNames.map(d => (
                <p key={d} className="text-xs font-medium text-muted-foreground text-center">{d}</p>
              ))}
            </div>
          )}
          <div className={`grid gap-2 ${dateRange === "today" || dateRange === "tomorrow" ? "grid-cols-1" : "grid-cols-7"}`}>
            {calendarDays.map((date, i) => {
              const dayBookings = getBookingsForDate(date);
              const isToday = date.toDateString() === now.toDateString();
              const isCurrentMonth = date.getMonth() === currentMonth;
              return (
                <div
                  key={i}
                  className={`border rounded-lg p-2 min-h-[100px] ${isToday ? "border-primary bg-primary/5" : ""} ${!isCurrentMonth && dateRange === "month" ? "opacity-40" : ""}`}
                >
                  <p className={`text-xs font-medium mb-1 ${isToday ? "text-primary" : "text-muted-foreground"}`}>
                    {date.getDate()}/{date.getMonth() + 1}
                  </p>
                  {dayBookings.map(b => (
                    <button
                      key={b.id}
                      onClick={() => setDetailBooking(b)}
                      className="block w-full text-left text-xs bg-muted rounded p-1 mb-1 truncate cursor-pointer hover:bg-primary/10 hover:border-primary border border-transparent transition-colors"
                      title={`${b.customer_name} — ${b.brand_model}`}
                    >
                      <p className="font-medium truncate">{b.customer_name.split(" ")[0]} · {b.brand_model}</p>
                      <p className="text-muted-foreground text-[10px]">
                        {b.device_type}
                        {b.preferred_time && (() => {
                          const m = b.preferred_time.match(/kl\.?\s*(\d{1,2}:\d{2})/);
                          return m ? ` · ${m[1]}` : "";
                        })()}
                      </p>
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!loading && view === "list" && filtered.length === 0 && (
        <div className="text-center py-12 space-y-2">
          <CalendarCheck className="h-12 w-12 text-muted-foreground mx-auto" />
          <p className="text-muted-foreground">Ingen bookinger funnet.</p>
        </div>
      )}

      {view === "list" && (
        <div className="space-y-3">
          {filtered.map(booking => (
            <Card key={booking.id} className="hover:shadow-md transition-shadow">
              <CardContent className="py-4 space-y-2">
                <div className="flex items-center justify-between cursor-pointer" onClick={() => setDetailBooking(booking)}>
                  {statusBadge(booking)}
                  <span className="text-xs text-muted-foreground">{booking.location}</span>
                </div>
                <p className="text-sm"><strong>{booking.customer_name}</strong> — {booking.brand_model} ({booking.device_type})</p>
                <p className="text-sm text-muted-foreground">{booking.problem_description}</p>
                {booking.preferred_time && (
                  <div className="flex items-center gap-1.5 text-sm text-primary font-medium">
                    <CalendarCheck className="h-4 w-4" /> {booking.preferred_time}
                  </div>
                )}
                {booking.cancellation_reason && (
                  <p className="text-xs text-destructive">Grunn: {booking.cancellation_reason}</p>
                )}
                <p className="text-xs text-muted-foreground">Tlf: {booking.phone_number} · Opprettet: {new Date(booking.created_at).toLocaleDateString("nb-NO")}</p>

                {booking.status === "pending" && (
                  <div className="flex items-center gap-2 pt-2">
                    <Button size="sm" onClick={() => openConvertDialog(booking)} disabled={converting === booking.id}>
                      <ArrowRightCircle className="h-4 w-4 mr-1" />
                      {converting === booking.id ? "Oppretter..." : "Gjør om til ordre"}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setCancelBooking(booking)}>
                      <XIcon className="h-4 w-4 mr-1" /> Kanseller
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" variant="ghost" className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Slett booking?</AlertDialogTitle>
                          <AlertDialogDescription>Denne handlingen kan ikke angres.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Avbryt</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteBooking(booking.id)}>Slett</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Cancel dialog */}
      <Dialog open={!!cancelBooking} onOpenChange={() => { setCancelBooking(null); setCancelReason(""); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Kanseller booking</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Kansellerer booking for <strong>{cancelBooking?.customer_name}</strong>
            </p>
            <div className="space-y-2">
              <Label>Grunn for kansellering (valgfritt)</Label>
              <Textarea value={cancelReason} onChange={e => setCancelReason(e.target.value)} placeholder="Beskriv hvorfor bookingen kanselleres..." rows={3} />
            </div>
            <Button onClick={handleCancel} variant="destructive" className="w-full">Kanseller booking</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Convert to order dialog with warranty selection */}
      <Dialog open={!!convertBooking} onOpenChange={() => { setConvertBooking(null); setWarrantyType(""); setWarrantyDays(""); setConvertImei(""); setConvertImeiUnreadable(false); setConvertPasscode(""); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Gjør om til ordre</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Konverterer booking for <strong>{convertBooking?.customer_name}</strong> ({convertBooking?.brand_model}).
            </p>
            <div className="space-y-2">
              <Label>IMEI / serienummer</Label>
              <Input
                value={convertImei}
                onChange={e => setConvertImei(e.target.value)}
                disabled={convertImeiUnreadable}
                placeholder="15 sifre — *#06# på telefonen"
                className="font-mono"
              />
              <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={convertImeiUnreadable}
                  onChange={e => { setConvertImeiUnreadable(e.target.checked); if (e.target.checked) setConvertImei(""); }}
                  className="h-3.5 w-3.5"
                />
                Kan ikke leses — telefonen må fikses først
              </label>
            </div>
            <div className="space-y-2">
              <Label>Kode til telefonen (for testing)</Label>
              <Input
                value={convertPasscode}
                onChange={e => setConvertPasscode(e.target.value)}
                placeholder="f.eks. 1234 eller mønster-beskrivelse"
                className="font-mono"
              />
              <p className="text-xs text-muted-foreground">Brukes for å teste enheten under reparasjon.</p>
            </div>
            <div className="space-y-2">
              <Label>Garanti (valgfritt)</Label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  value={warrantyType}
                  onChange={e => setWarrantyType(e.target.value)}
                  placeholder="Type, f.eks. Skjerm"
                />
                <Input
                  type="number"
                  value={warrantyDays}
                  onChange={e => setWarrantyDays(e.target.value)}
                  placeholder="Dager, f.eks. 90"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Garanti hentes automatisk fra produktet i lageret når deler legges til. La stå tomt om du vil sette det senere.
              </p>
            </div>
            <Button onClick={confirmConvert} className="w-full" disabled={!!converting}>
              <ArrowRightCircle className="h-4 w-4 mr-1" />
              {converting ? "Oppretter..." : "Opprett ordre"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Booking detail dialog */}
      <Dialog open={!!detailBooking} onOpenChange={() => setDetailBooking(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Booking-detaljer</DialogTitle>
          </DialogHeader>
          {detailBooking && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                {statusBadge(detailBooking)}
                <span className="text-xs text-muted-foreground">{detailBooking.location}</span>
              </div>
              <div className="bg-muted rounded-lg p-3 space-y-1.5 text-sm">
                <p><strong>Kunde:</strong> {detailBooking.customer_name}</p>
                <p><strong>Telefon:</strong> {detailBooking.phone_number}</p>
                <p><strong>Enhet:</strong> {detailBooking.brand_model} ({detailBooking.device_type})</p>
                <p><strong>Problem:</strong> {detailBooking.problem_description}</p>
              </div>
              {detailBooking.preferred_time && (
                <div className="flex items-center gap-1.5 text-sm text-primary font-medium">
                  <CalendarCheck className="h-4 w-4" /> {formatBookingTime(detailBooking)}
                </div>
              )}
              {detailImages.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-xs">Bilder fra kunde</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {detailImages.map(img => (
                      <a
                        key={img.id}
                        href={getBookingImageUrl(img.file_path)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <img
                          src={getBookingImageUrl(img.file_path)}
                          alt={img.file_name}
                          className="w-full h-24 object-cover rounded-md border hover:opacity-80 transition-opacity"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}
              {detailBooking.cancellation_reason && (
                <p className="text-xs text-destructive">Grunn: {detailBooking.cancellation_reason}</p>
              )}
              <p className="text-xs text-muted-foreground">
                Opprettet: {new Date(detailBooking.created_at).toLocaleString("nb-NO")}
              </p>
              {detailBooking.status === "pending" && (
                <div className="flex items-center gap-2 pt-2">
                  <Button size="sm" onClick={() => { openConvertDialog(detailBooking); setDetailBooking(null); }} disabled={converting === detailBooking.id}>
                    <ArrowRightCircle className="h-4 w-4 mr-1" /> Gjør om til ordre
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => { setCancelBooking(detailBooking); setDetailBooking(null); }}>
                    <XIcon className="h-4 w-4 mr-1" /> Kanseller
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BookingsTab;
