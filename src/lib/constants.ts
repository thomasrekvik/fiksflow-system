// Note: Location names are now stored per-company in the `locations` table.
// Use `useCompany().locations` / `locationNames` instead of any hardcoded list.


export const DEVICE_TYPES = [
  { value: 'mobil', label: 'Mobil' },
  { value: 'PC', label: 'PC' },
  { value: 'nettbrett', label: 'Nettbrett' },
  { value: 'smartklokke', label: 'Smartklokke' },
] as const;

export const PART_TYPES = [
  'Batteri', 'Skjerm', 'Ladeport', 'Bakglass', 'Bakkamera', 'Front Kamera',
] as const;

export const BRANDS: Record<string, string[]> = {
  Mobil: ['Apple', 'Samsung', 'Huawei', 'Motorola', 'OnePlus', 'Xiaomi', 'Google'],
  Nettbrett: ['Apple', 'Samsung', 'Huawei', 'Lenovo'],
  Smartklokke: ['Apple', 'Samsung', 'Huawei', 'Garmin'],
  PC: ['Apple', 'Lenovo', 'HP', 'Dell', 'Asus', 'Acer'],
};

export const UNIT_TYPES = ['Mobil', 'Nettbrett', 'Smartklokke', 'PC'] as const;

export const STATUS_LABELS: Record<number, string> = {
  1: 'Vi har mottatt enheten din',
  2: 'Vi feilsøker enheten din',
  3: 'Reparasjon pågår',
  4: 'Vi venter på deler',
  5: 'Klar til henting',
  6: 'Reparasjonen er fullført',
  7: 'Sendt til annen avdeling',
};
