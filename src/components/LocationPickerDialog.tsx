import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MapPin, Building2 } from "lucide-react";
import { useCompany } from "@/hooks/use-company";
import { useActiveLocation } from "@/hooks/use-active-location";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Show "Alle avdelinger" as an option (admin overview). */
  allowAll?: boolean;
  title?: string;
  description?: string;
}

const LocationPickerDialog = ({
  open,
  onOpenChange,
  allowAll = false,
  title = "Velg avdeling",
  description = "Hvilken avdeling skal du administrere?",
}: Props) => {
  const { locations } = useCompany();
  const { setActiveLocation } = useActiveLocation();

  const handlePick = (loc: string) => {
    setActiveLocation(loc);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" onPointerDownOutside={e => e.preventDefault()} onEscapeKeyDown={e => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2 pt-2">
          {allowAll && (
            <Button
              variant="outline"
              className="h-14 justify-start gap-3 text-base"
              onClick={() => handlePick("all")}
            >
              <Building2 className="h-5 w-5 text-muted-foreground" />
              <div className="text-left">
                <div className="font-semibold">Alle avdelinger</div>
                <div className="text-xs text-muted-foreground">Oversikt på tvers</div>
              </div>
            </Button>
          )}
          {locations.map(loc => (
            <Button
              key={loc.id}
              variant="outline"
              className="h-14 justify-start gap-3 text-base hover:border-primary"
              onClick={() => handlePick(loc.name)}
            >
              <MapPin className="h-5 w-5 text-primary" />
              <div className="text-left">
                <div className="font-semibold">{loc.name}</div>
                {loc.address && <div className="text-xs text-muted-foreground">{loc.address}</div>}
              </div>
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LocationPickerDialog;
