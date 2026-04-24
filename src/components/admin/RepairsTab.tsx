import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList,
  BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Search, ChevronRight, Plus, Trash2, Download, FileText, Filter, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { STATUS_LABELS, DEVICE_TYPES } from "@/lib/constants";
import { useCompany } from "@/hooks/use-company";
import { useToast } from "@/hooks/use-toast";
import { downloadCSV } from "@/lib/exportCSV";
import { formatDate, formatRefNumber, formatMoney } from "@/lib/formatHelpers";
import RepairPartsEditor from "./RepairPartsEditor";
import RepairStatusTimeline from "./RepairStatusTimeline";
import RepairImageUploader from "./RepairImageUploader";

type Repair = {
  id: string;
  reference_number: string;
  customer_name: string;
  phone_number: string;
  device_type: string;
  brand_model: string;
  imei: string | null;
  device_passcode?: string | null;
  problem_description: string;
  preferred_time: string | null;
  location: string;
  status: number;
  technician_notes: string | null;
  estimated_price: string | null;
  technician_name: string | null;
  internal_notes: string | null;
  forwarded: boolean;
  forwarded_from: string | null;
  forwarded_to: string | null;
  created_at: string;
  updated_at: string;
};

interface RepairsTabProps {
  repairs: Repair[];
  loading: boolean;
  onRefresh: () => void;
  selectedLocation: string;
}

// Status grouping: status 2 = diagnose, 4 = waiting parts, 3 = repairing, 5 = ready, 6 = completed
const STATUS_SECTIONS = [
  { label: "Under diagnose", statuses: [1, 2], color: "bg-blue-500" },
  { label: "Venter på deler", statuses: [4], color: "bg-warning" },
  { label: "Under reparasjon", statuses: [3], color: "bg-primary" },
  { label: "Sendt til annen avdeling", statuses: [7], color: "bg-purple-500" },
  { label: "Klar til levering", statuses: [5], color: "bg-success" },
];

const RepairsTab = ({ repairs, loading, onRefresh, selectedLocation }: RepairsTabProps) => {
  const { toast } = useToast();
  const { company, locationNames } = useCompany();
  const brandName = company?.name || "";
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRepair, setSelectedRepair] = useState<Repair | null>(null);
  const [editForm, setEditForm] = useState<Partial<Repair>>({});
  const [partsTotal, setPartsTotal] = useState(0);
  const [showCreate, setShowCreate] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [createForm, setCreateForm] = useState({
    customer_name: "", phone_number: "", customer_email: "", device_type: "", brand_model: "",
    imei: "", imei_unreadable: false, device_passcode: "",
    problem_description: "", location: selectedLocation !== "all" ? selectedLocation : (locationNames[0] || ""),
    estimated_price: "", technician_notes: "", internal_notes: "", initial_status: "1",
  });

  const openEdit = (repair: Repair) => {
    setSelectedRepair(repair);
    setEditForm({
      location: repair.location,
      imei: repair.imei || "",
      device_passcode: (repair as any).device_passcode || "",
      technician_notes: repair.technician_notes || "",
      internal_notes: repair.internal_notes || "",
      estimated_price: repair.estimated_price || "",
      forwarded: repair.forwarded,
      forwarded_from: repair.forwarded_from || "",
      forwarded_to: repair.forwarded_to || "",
    });
  };

  const handleStatusChange = async (newStatus: number, opts?: { forwardedTo?: string }) => {
    if (!selectedRepair) return;
    const updates: any = { status: newStatus };
    // Når vi velger "Sendt til annen avdeling" merker vi også på selve reparasjonen
    if (newStatus === 7 && opts?.forwardedTo) {
      updates.forwarded = true;
      updates.forwarded_from = selectedRepair.location;
      updates.forwarded_to = opts.forwardedTo;
    }
    const { error } = await supabase.from("repairs").update(updates).eq("id", selectedRepair.id);
    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Status oppdatert" });
      setSelectedRepair({ ...selectedRepair, ...updates });
      onRefresh();
    }
  };

  const handleSave = async () => {
    if (!selectedRepair) return;
    const { error } = await supabase.from("repairs").update({
      location: editForm.location as any,
      imei: (editForm as any).imei || null,
      device_passcode: (editForm as any).device_passcode || null,
      technician_notes: editForm.technician_notes || null,
      internal_notes: editForm.internal_notes || null,
      estimated_price: editForm.estimated_price || null,
      forwarded: editForm.forwarded,
      forwarded_from: editForm.forwarded ? editForm.forwarded_from || null : null,
      forwarded_to: editForm.forwarded ? editForm.forwarded_to || null : null,
    }).eq("id", selectedRepair.id);
    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Oppdatert" });
      setSelectedRepair(null);
      onRefresh();
    }
  };

  const handleDelete = async (repairId: string) => {
    const { error } = await supabase.from("repairs").delete().eq("id", repairId);
    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Slettet" });
      setSelectedRepair(null);
      onRefresh();
    }
  };

  const handleCreate = async () => {
    if (!createForm.customer_name || !createForm.phone_number || !createForm.device_type || !createForm.brand_model || !createForm.problem_description) {
      toast({ title: "Feil", description: "Fyll ut alle obligatoriske felt.", variant: "destructive" });
      return;
    }
    const { error } = await supabase.from("repairs").insert({
      customer_name: createForm.customer_name, phone_number: createForm.phone_number,
      customer_email: createForm.customer_email.trim() || null,
      device_type: createForm.device_type as any, brand_model: createForm.brand_model,
      imei: createForm.imei_unreadable ? null : (createForm.imei || null),
      imei_unreadable: createForm.imei_unreadable,
      device_passcode: createForm.device_passcode || null,
      problem_description: createForm.problem_description, location: createForm.location as any,
      estimated_price: createForm.estimated_price || null, technician_notes: createForm.technician_notes || null,
      internal_notes: createForm.internal_notes || null, status: parseInt(createForm.initial_status),
      reference_number: "temp",
    } as any);
    if (error) {
      toast({ title: "Feil", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Opprettet" });
      setShowCreate(false);
      setCreateForm({ customer_name: "", phone_number: "", customer_email: "", device_type: "", brand_model: "", imei: "", imei_unreadable: false, device_passcode: "", problem_description: "", location: selectedLocation !== "all" ? selectedLocation : (locationNames[0] || ""), estimated_price: "", technician_notes: "", internal_notes: "", initial_status: "1" });
      onRefresh();
    }
  };

  const generatePDF = (repair: Repair) => {
    const refDisplay = formatRefNumber(repair.reference_number, company);
    const content = `
ORDREBEKREFTELSE${brandName ? " — " + brandName : ""}
========================
Referansenummer: ${refDisplay}
Dato: ${formatDate(repair.created_at, company)}

KUNDEINFO:
Navn: ${repair.customer_name}
Telefon: ${repair.phone_number}

ENHET:
Type: ${repair.device_type}
Merke/Modell: ${repair.brand_model}

PROBLEM:
${repair.problem_description}

${repair.estimated_price ? `Estimert pris: ${repair.estimated_price}` : ""}
${repair.technician_notes ? `\nNotater:\n${repair.technician_notes}` : ""}

Lokasjon: ${repair.location}
Status: ${STATUS_LABELS[repair.status]}
${company?.default_warranty_days ? `\nGaranti: ${company.default_warranty_days} dager fra fullført reparasjon.` : ""}
${company?.repair_terms ? `\nVILKÅR:\n${company.repair_terms}` : ""}
========================
    `.trim();

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ordre_${refDisplay}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Ordrebekreftelse lastet ned" });
  };

  const exportRepairs = () => {
    const headers = ["Ref", "Kunde", "Telefon", "Enhet", "Modell", "Problem", "Status", "Lokasjon", "Pris", "Opprettet"];
    const rows = allFiltered.map(r => [
      formatRefNumber(r.reference_number, company), r.customer_name, r.phone_number, r.device_type,
      r.brand_model, r.problem_description, STATUS_LABELS[r.status] || "", r.location,
      r.estimated_price || "", formatDate(r.created_at, company),
    ]);
    downloadCSV(`reparasjoner_${new Date().toISOString().split("T")[0]}.csv`, headers, rows);
  };

  // Filter by search
  const allFiltered = repairs.filter(r =>
    r.reference_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.phone_number.includes(searchQuery) ||
    (r.imei || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Active repairs grouped by section
  const getRepairsForSection = (statuses: number[]) =>
    allFiltered.filter(r => statuses.includes(r.status)).sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  // Completed (status 6)
  const completedRepairs = allFiltered.filter(r => r.status === 6).sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());

  // Find the max count across sections for equal height
  const sectionCounts = STATUS_SECTIONS.map(s => getRepairsForSection(s.statuses).length);
  const maxCount = Math.max(...sectionCounts, 1);

  const getStatusBadgeVariant = (status: number) => status >= 5 ? "default" as const : "secondary" as const;

  const RepairCard = ({ repair }: { repair: Repair }) => (
    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => openEdit(repair)}>
      <CardContent className="py-3 px-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-xs">{formatRefNumber(repair.reference_number, company)}</span>
            </div>
            <p className="text-sm text-foreground truncate">{repair.customer_name} — {repair.brand_model}</p>
            <p className="text-xs text-muted-foreground">{formatDate(repair.created_at, company)}</p>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-4">
      {selectedRepair ? (
        <div className="space-y-4">
          {/* Breadcrumbs */}
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink
                  onClick={() => setSelectedRepair(null)}
                  className="cursor-pointer flex items-center gap-1"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Reparasjoner
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{formatRefNumber(selectedRepair.reference_number, company)} — {selectedRepair.customer_name}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          {/* Kompakt header: tittel + nøkkelinfo + actions på én linje */}
          <Card>
            <CardContent className="py-3 px-4 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-4 flex-wrap min-w-0">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold font-mono">{formatRefNumber(selectedRepair.reference_number, company)}</h2>
                    <Badge variant={getStatusBadgeVariant(selectedRepair.status)} className="text-xs">
                      {STATUS_LABELS[selectedRepair.status]}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {selectedRepair.customer_name} · {selectedRepair.phone_number} · {selectedRepair.brand_model} ({selectedRepair.device_type})
                    {selectedRepair.imei && <> · <span className="font-mono">IMEI: {selectedRepair.imei}</span></>}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Endelig pris</p>
                  <p className="text-lg font-bold text-primary leading-none">{formatMoney(partsTotal, company)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => generatePDF(selectedRepair)} className="gap-1.5 h-8">
                  <FileText className="h-3.5 w-3.5" /> Ordre
                </Button>
                <Button size="sm" onClick={handleSave} className="h-8">Lagre</Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="icon" className="text-destructive hover:text-destructive h-8 w-8">
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Slett ordre?</AlertDialogTitle>
                      <AlertDialogDescription>Er du sikker på at du vil slette ordre {formatRefNumber(selectedRepair.reference_number, company)}? Dette kan ikke angres.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Avbryt</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(selectedRepair.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Slett</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>

          {/* 3-kolonne layout: Status | Deler & pris | Notater & meta */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* Kolonne 1: Problem + Status timeline */}
            <div className="lg:col-span-4 space-y-3">
              <Card>
                <CardContent className="pt-3 pb-3 space-y-1">
                  <Label className="text-xs font-semibold">Problem</Label>
                  <p className="text-sm">{selectedRepair.problem_description}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-3 pb-3">
                  <RepairStatusTimeline
                    repairId={selectedRepair.id}
                    currentStatus={selectedRepair.status}
                    currentLocation={selectedRepair.location}
                    onStatusChange={handleStatusChange}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Kolonne 2: Pris + Deler brukt (kjernen) */}
            <div className="lg:col-span-4 space-y-3">
              <Card>
                <CardContent className="pt-3 pb-3 space-y-2">
                  <div className="flex items-end gap-3">
                    <div className="flex-1 space-y-1">
                      <Label className="text-xs">Estimert pris (til kunde)</Label>
                      <Input
                        value={editForm.estimated_price || ""}
                        onChange={e => setEditForm(f => ({ ...f, estimated_price: e.target.value }))}
                        placeholder="F.eks. 1500 kr"
                        className="h-9"
                      />
                    </div>
                    <div className="text-right pb-1">
                      <p className="text-[10px] text-muted-foreground uppercase">Endelig</p>
                      <p className="text-xl font-bold text-primary leading-none">{formatMoney(partsTotal, company)}</p>
                    </div>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-snug">
                    Estimert pris er kun et anslag. Følgefeil kan oppdages under diagnose/reparasjon — kunden varsles alltid før fullføring hvis totalen avviker.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-3 pb-3">
                  <RepairPartsEditor repairId={selectedRepair.id} onTotalChange={setPartsTotal} />
                </CardContent>
              </Card>
            </div>

            {/* Kolonne 3: Notater + meta */}
            <div className="lg:col-span-4 space-y-3">
              <Card>
                <CardContent className="pt-3 pb-3 space-y-2">
                  <Label className="text-xs">Notater fra tekniker <span className="text-muted-foreground">(synlig for kunde)</span></Label>
                  <Textarea value={editForm.technician_notes || ""} onChange={e => setEditForm(f => ({ ...f, technician_notes: e.target.value }))} rows={2} className="text-sm" />
                  <RepairImageUploader repairId={selectedRepair.id} isInternal={false} />
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-3 pb-3 space-y-2">
                  <Label className="text-xs">Interne notater <span className="text-muted-foreground">(kun internt)</span></Label>
                  <Textarea value={editForm.internal_notes || ""} onChange={e => setEditForm(f => ({ ...f, internal_notes: e.target.value }))} rows={2} className="text-sm" placeholder="Notater kun for internt bruk..." />
                  <RepairImageUploader repairId={selectedRepair.id} isInternal={true} />
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-3 pb-3 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Lokasjon</Label>
                      <Select value={editForm.location} onValueChange={v => setEditForm(f => ({ ...f, location: v }))}>
                        <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                        <SelectContent>{locationNames.map(loc => <SelectItem key={loc} value={loc}>{loc}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">IMEI / serienummer</Label>
                      <Input
                        value={(editForm as any).imei || ""}
                        onChange={e => setEditForm(f => ({ ...f, imei: e.target.value } as any))}
                        placeholder="15 sifre"
                        className="h-9 text-sm font-mono"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">PIN / kode til telefonen <span className="text-muted-foreground">(for testing)</span></Label>
                    <Input
                      value={(editForm as any).device_passcode || ""}
                      onChange={e => setEditForm(f => ({ ...f, device_passcode: e.target.value } as any))}
                      placeholder="f.eks. 1234 eller mønster-beskrivelse"
                      className="h-9 text-sm font-mono"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      ) : (
      <>
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-10" placeholder="Søk ref, navn, telefon eller IMEI..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </div>
        <Button variant="outline" size="sm" onClick={exportRepairs} className="gap-2">
          <Download className="h-4 w-4" /> Eksporter
        </Button>
        <Button onClick={() => setShowCreate(true)} className="gap-2 shrink-0">
          <Plus className="h-4 w-4" /> Ny ordre
        </Button>
      </div>

      {loading && <p className="text-center text-muted-foreground py-8">Laster...</p>}

      {!loading && (
        <>
          {/* Status sections - equal height columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {STATUS_SECTIONS.map(section => {
              const sectionRepairs = getRepairsForSection(section.statuses);
              return (
                <div key={section.label} className="flex flex-col">
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${section.color}`} />
                    <h3 className="text-sm font-semibold">{section.label}</h3>
                    <Badge variant="secondary" className="text-xs ml-auto">{sectionRepairs.length}</Badge>
                  </div>
                  <div className="flex-1 border rounded-lg p-2 space-y-2 min-h-[200px] bg-muted/20">
                    {sectionRepairs.length === 0 && (
                      <p className="text-xs text-muted-foreground text-center py-4">Ingen</p>
                    )}
                    {sectionRepairs.map(repair => (
                      <RepairCard key={repair.id} repair={repair} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Completed repairs */}
          {completedRepairs.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2.5 h-2.5 rounded-full bg-muted-foreground" />
                <h3 className="text-sm font-semibold text-muted-foreground">Fullført og hentet</h3>
                <Badge variant="outline" className="text-xs ml-auto">{completedRepairs.length}</Badge>
              </div>
              <div className="space-y-2">
                {completedRepairs.map(repair => (
                  <Card key={repair.id} className="cursor-pointer hover:shadow-md transition-shadow opacity-60" onClick={() => openEdit(repair)}>
                    <CardContent className="py-3 px-4 flex items-center justify-between">
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs">{formatRefNumber(repair.reference_number, company)}</span>
                          <Badge variant="default" className="text-xs">{STATUS_LABELS[repair.status]}</Badge>
                        </div>
                        <p className="text-sm text-foreground truncate">{repair.customer_name} — {repair.brand_model}</p>
                        <p className="text-xs text-muted-foreground">{repair.location} · {formatDate(repair.created_at, company)}</p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </>
      )}
      </>
      )}

      {/* Create Order Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Ny ordre</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Fullt navn *</Label><Input value={createForm.customer_name} onChange={e => setCreateForm(f => ({ ...f, customer_name: e.target.value }))} placeholder="Ola Nordmann" /></div>
            <div className="space-y-2"><Label>Telefonnummer *</Label><Input type="tel" value={createForm.phone_number} onChange={e => setCreateForm(f => ({ ...f, phone_number: e.target.value }))} placeholder="412 34 567" /></div>
            <div className="space-y-2">
              <Label>E-post (valgfritt)</Label>
              <Input type="email" value={createForm.customer_email} onChange={e => setCreateForm(f => ({ ...f, customer_email: e.target.value }))} placeholder="ola@eksempel.no" />
              <p className="text-xs text-muted-foreground">Brukes til statusvarsler (klar til henting / ferdig).</p>
            </div>
            <div className="space-y-2">
              <Label>Enhetstype *</Label>
              <Select value={createForm.device_type} onValueChange={v => setCreateForm(f => ({ ...f, device_type: v }))}>
                <SelectTrigger><SelectValue placeholder="Velg enhetstype" /></SelectTrigger>
                <SelectContent>{DEVICE_TYPES.map(d => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Merke/modell *</Label><Input value={createForm.brand_model} onChange={e => setCreateForm(f => ({ ...f, brand_model: e.target.value }))} placeholder="iPhone 15 Pro" /></div>
            <div className="space-y-2">
              <Label>IMEI / serienummer</Label>
              <Input
                value={createForm.imei}
                onChange={e => setCreateForm(f => ({ ...f, imei: e.target.value }))}
                disabled={createForm.imei_unreadable}
                placeholder="15 sifre — *#06# på telefonen"
                className="font-mono"
              />
              <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={createForm.imei_unreadable}
                  onChange={e => setCreateForm(f => ({ ...f, imei_unreadable: e.target.checked, imei: e.target.checked ? "" : f.imei }))}
                  className="h-3.5 w-3.5"
                />
                Kan ikke leses — telefonen må fikses først
              </label>
            </div>
            <div className="space-y-2">
              <Label>Kode til telefonen (for testing)</Label>
              <Input value={createForm.device_passcode} onChange={e => setCreateForm(f => ({ ...f, device_passcode: e.target.value }))} placeholder="f.eks. 1234 eller mønster-beskrivelse" className="font-mono" />
            </div>
            <div className="space-y-2"><Label>Beskrivelse av problem *</Label><Textarea value={createForm.problem_description} onChange={e => setCreateForm(f => ({ ...f, problem_description: e.target.value }))} placeholder="Beskriv problemet..." rows={3} /></div>
            <div className="space-y-2">
              <Label>Lokasjon</Label>
              <Select value={createForm.location} onValueChange={v => setCreateForm(f => ({ ...f, location: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{locationNames.map(loc => <SelectItem key={loc} value={loc}>{loc}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Startstatus</Label>
              <Select value={createForm.initial_status} onValueChange={v => setCreateForm(f => ({ ...f, initial_status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{Object.entries(STATUS_LABELS).map(([key, label]) => <SelectItem key={key} value={key}>{label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Estimert pris</Label><Input value={createForm.estimated_price} onChange={e => setCreateForm(f => ({ ...f, estimated_price: e.target.value }))} placeholder="F.eks. 1500 kr" /></div>
            <div className="space-y-2"><Label>Notater</Label><Textarea value={createForm.technician_notes} onChange={e => setCreateForm(f => ({ ...f, technician_notes: e.target.value }))} placeholder="Synlig for kunden..." rows={2} /></div>
            <div className="space-y-2"><Label>Interne notater <span className="text-xs text-muted-foreground">(ikke synlig for kunde)</span></Label><Textarea value={createForm.internal_notes} onChange={e => setCreateForm(f => ({ ...f, internal_notes: e.target.value }))} placeholder="Kun for internt bruk..." rows={2} /></div>
            <Button onClick={handleCreate} className="w-full h-12">Opprett ordre</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RepairsTab;
export type { Repair };
