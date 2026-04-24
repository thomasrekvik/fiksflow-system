import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ImagePlus, X, Loader2 } from "lucide-react";

interface Props {
  files: File[];
  onChange: (files: File[]) => void;
}

// Bruker-flyt: bilder lastes ned lokalt før booking sendes,
// så kun selecting/preview/remove før insert.
const BookingImageUploader = ({ files, onChange }: Props) => {
  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files;
    if (!picked) return;
    const arr = Array.from(picked).slice(0, 5 - files.length);
    onChange([...files, ...arr].slice(0, 5));
    e.target.value = "";
  };

  const remove = (idx: number) => onChange(files.filter((_, i) => i !== idx));

  return (
    <div className="space-y-2">
      <Label className="text-sm">Bilder av enheten — valgfritt (maks 5)</Label>
      <p className="text-xs text-muted-foreground">
        Hjelper teknikeren å forstå problemet bedre.
      </p>
      {files.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {files.map((f, idx) => (
            <div key={idx} className="relative group">
              <img
                src={URL.createObjectURL(f)}
                alt={f.name}
                className="w-full h-20 object-cover rounded-md border"
              />
              <button
                type="button"
                onClick={() => remove(idx)}
                className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
      {files.length < 5 && (
        <div>
          <Label htmlFor="bk-upload" className="cursor-pointer inline-flex">
            <div className="flex items-center gap-2 text-sm text-primary hover:underline">
              <ImagePlus className="h-4 w-4" /> Velg bilder
            </div>
          </Label>
          <Input
            id="bk-upload" type="file" accept="image/*" multiple className="hidden"
            onChange={onPick}
          />
        </div>
      )}
    </div>
  );
};

// Helper for å laste opp etter at booking er opprettet
export async function uploadBookingImages(bookingId: string, files: File[]) {
  for (const f of files) {
    const ext = f.name.split(".").pop();
    const path = `${bookingId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error: upErr } = await supabase.storage.from("booking-images").upload(path, f);
    if (upErr) continue;
    await supabase.from("booking_images").insert({
      booking_id: bookingId, file_path: path, file_name: f.name,
    });
  }
}

export default BookingImageUploader;
