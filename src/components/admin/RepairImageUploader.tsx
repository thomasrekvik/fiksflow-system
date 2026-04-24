import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ImagePlus, Trash2, X, EyeOff, Eye } from "lucide-react";

interface RepairImageUploaderProps {
  repairId: string;
  isInternal?: boolean;
  label?: string;
}

const RepairImageUploader = ({ repairId, isInternal = false, label }: RepairImageUploaderProps) => {
  const { toast } = useToast();
  const [images, setImages] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => { fetchImages(); }, [repairId, isInternal]);

  const fetchImages = async () => {
    const { data } = await supabase
      .from("repair_images")
      .select("*")
      .eq("repair_id", repairId)
      .eq("is_internal", isInternal)
      .order("created_at", { ascending: false });
    setImages(data || []);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);

    const fileExt = file.name.split(".").pop();
    const filePath = `${repairId}/${isInternal ? "internal" : "customer"}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("repair-images").upload(filePath, file);

    if (uploadError) {
      toast({ title: "Feil", description: uploadError.message, variant: "destructive" });
      setUploading(false);
      return;
    }

    const { error: dbError } = await supabase.from("repair_images").insert({
      repair_id: repairId, file_path: filePath, file_name: file.name, is_internal: isInternal,
    });

    if (dbError) {
      toast({ title: "Feil", description: dbError.message, variant: "destructive" });
    } else {
      toast({ title: "Bilde lastet opp" });
      fetchImages();
    }
    setUploading(false);
    e.target.value = "";
  };

  const handleDelete = async (image: any) => {
    await supabase.storage.from("repair-images").remove([image.file_path]);
    await supabase.from("repair_images").delete().eq("id", image.id);
    toast({ title: "Bilde slettet" });
    fetchImages();
  };

  const getPublicUrl = (filePath: string) => {
    const { data } = supabase.storage.from("repair-images").getPublicUrl(filePath);
    return data.publicUrl;
  };

  const heading = label || (isInternal ? "Bilder for intern bruk" : "Bilder for tekniker-notater");
  const Icon = isInternal ? EyeOff : Eye;

  return (
    <div className="space-y-2">
      <Label className="text-xs font-medium flex items-center gap-1.5">
        <Icon className={`h-3.5 w-3.5 ${isInternal ? "text-muted-foreground" : "text-primary"}`} />
        {heading}
      </Label>

      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {images.map(img => (
            <div key={img.id} className="relative group">
              <img
                src={getPublicUrl(img.file_path)}
                alt={img.file_name}
                className="w-full h-20 object-cover rounded-md cursor-pointer border"
                onClick={() => setPreviewUrl(getPublicUrl(img.file_path))}
              />
              <button
                onClick={() => handleDelete(img)}
                className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div>
        <Label htmlFor={`upload-${repairId}-${isInternal ? "i" : "c"}`} className="cursor-pointer">
          <div className="flex items-center gap-2 text-xs text-primary hover:underline">
            <ImagePlus className="h-3.5 w-3.5" />
            {uploading ? "Laster opp..." : "Last opp bilde"}
          </div>
        </Label>
        <Input
          id={`upload-${repairId}-${isInternal ? "i" : "c"}`}
          type="file" accept="image/*" className="hidden"
          onChange={handleUpload} disabled={uploading}
        />
      </div>

      {previewUrl && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => setPreviewUrl(null)}>
          <button className="absolute top-4 right-4 text-white" onClick={() => setPreviewUrl(null)}>
            <X className="h-6 w-6" />
          </button>
          <img src={previewUrl} alt="Preview" className="max-w-full max-h-full rounded-lg" />
        </div>
      )}
    </div>
  );
};

export default RepairImageUploader;
