import {
  Folder, FolderOpen, Smartphone, Tablet, Laptop, Monitor, Watch, Headphones, Speaker,
  Battery, BatteryCharging, Plug, PlugZap, Cable, Usb, Shield, ShieldCheck,
  Camera, Mic, Keyboard, Mouse, MemoryStick, HardDrive, Cpu,
  Wrench, Settings, Package, Box, Archive, Tag, Gift, Sparkles,
  Phone, Disc, Lightbulb, Wifi, Bluetooth, Car, Home, Gamepad2,
  Square, SquareDashed, ScanLine, Cog, PencilRuler, CircuitBoard,
  type LucideIcon,
} from "lucide-react";

export const CATEGORY_ICONS: { name: string; label: string; Icon: LucideIcon }[] = [
  { name: "folder", label: "Mappe", Icon: Folder },
  { name: "smartphone", label: "Mobil", Icon: Smartphone },
  { name: "tablet", label: "Nettbrett", Icon: Tablet },
  { name: "laptop", label: "Laptop", Icon: Laptop },
  { name: "monitor", label: "Skjerm", Icon: Monitor },
  { name: "watch", label: "Klokke", Icon: Watch },
  { name: "headphones", label: "Hodetelefon", Icon: Headphones },
  { name: "speaker", label: "Høyttaler", Icon: Speaker },
  { name: "phone", label: "Telefon", Icon: Phone },
  { name: "case", label: "Deksel", Icon: Square },
  { name: "screen-protector", label: "Skjermbeskytter", Icon: SquareDashed },
  { name: "shield", label: "Beskyttelse", Icon: Shield },
  { name: "shield-check", label: "Verifisert beskyttelse", Icon: ShieldCheck },
  { name: "battery", label: "Batteri", Icon: Battery },
  { name: "battery-charging", label: "Batteri lader", Icon: BatteryCharging },
  { name: "plug", label: "Lader", Icon: Plug },
  { name: "plug-zap", label: "Hurtiglader", Icon: PlugZap },
  { name: "cable", label: "Ladekabel", Icon: Cable },
  { name: "usb", label: "USB", Icon: Usb },
  { name: "camera", label: "Kamera", Icon: Camera },
  { name: "mic", label: "Mikrofon", Icon: Mic },
  { name: "keyboard", label: "Tastatur", Icon: Keyboard },
  { name: "mouse", label: "Mus", Icon: Mouse },
  { name: "memory-stick", label: "Minnekort", Icon: MemoryStick },
  { name: "hard-drive", label: "Harddisk", Icon: HardDrive },
  { name: "cpu", label: "Prosessor", Icon: Cpu },
  { name: "circuit", label: "Komponent", Icon: CircuitBoard },
  { name: "scan", label: "Skanner", Icon: ScanLine },
  { name: "disc", label: "Disk", Icon: Disc },
  { name: "wifi", label: "Wi-Fi", Icon: Wifi },
  { name: "bluetooth", label: "Bluetooth", Icon: Bluetooth },
  { name: "lightbulb", label: "Lys", Icon: Lightbulb },
  { name: "gamepad", label: "Gaming", Icon: Gamepad2 },
  { name: "car", label: "Bil", Icon: Car },
  { name: "home", label: "Hjem", Icon: Home },
  { name: "wrench", label: "Verktøy", Icon: Wrench },
  { name: "tools", label: "Reparasjon", Icon: PencilRuler },
  { name: "cog", label: "Innstilling", Icon: Cog },
  { name: "settings", label: "Innstillinger", Icon: Settings },
  { name: "package", label: "Pakke", Icon: Package },
  { name: "box", label: "Boks", Icon: Box },
  { name: "archive", label: "Arkiv", Icon: Archive },
  { name: "tag", label: "Etikett", Icon: Tag },
  { name: "gift", label: "Gave", Icon: Gift },
  { name: "sparkles", label: "Nytt", Icon: Sparkles },
];

const ICON_MAP = new Map(CATEGORY_ICONS.map(i => [i.name, i.Icon]));

export function getCategoryIcon(name: string | null | undefined, fallbackOpen = false): LucideIcon {
  if (name && ICON_MAP.has(name)) return ICON_MAP.get(name)!;
  return fallbackOpen ? FolderOpen : Folder;
}
