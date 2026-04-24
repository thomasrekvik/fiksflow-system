// Centralized formatting based on company_settings.
// Use these helpers everywhere instead of hardcoded "nb-NO" / "kr" / "25%" etc.

import type { CompanySettings } from "@/hooks/use-company";

/** Map ISO/db currency codes to common symbols. */
const CURRENCY_SYMBOLS: Record<string, string> = {
  NOK: "kr",
  SEK: "kr",
  DKK: "kr",
  EUR: "€",
  GBP: "£",
  USD: "$",
};

/** Map company language to a BCP-47 locale. */
const LANGUAGE_LOCALES: Record<string, string> = {
  nb: "nb-NO",
  sv: "sv-SE",
  da: "da-DK",
  en: "en-GB",
  de: "de-DE",
};

export const getLocale = (company: CompanySettings | null): string =>
  LANGUAGE_LOCALES[company?.language || "nb"] || "nb-NO";

export const getCurrencySymbol = (company: CompanySettings | null): string =>
  CURRENCY_SYMBOLS[(company?.currency || "NOK").toUpperCase()] || (company?.currency || "kr");

/** Format a money amount as "kr 1234.50" / "€ 1234.50" etc. */
export const formatMoney = (amount: number, company: CompanySettings | null): string => {
  const sym = getCurrencySymbol(company);
  return `${sym} ${amount.toFixed(2)}`;
};

/** Format an amount stored in øre (1/100 NOK) as a decimal string in nb-NO, e.g. "1 234,50". */
export const formatOre = (
  ore: number,
  opts: Intl.NumberFormatOptions = { minimumFractionDigits: 2 },
): string => (ore / 100).toLocaleString("nb-NO", opts);

/** Format an amount in øre as a NOK currency string, e.g. "kr 1 234". */
export const formatOreCurrency = (
  ore: number,
  opts: Intl.NumberFormatOptions = { style: "currency", currency: "NOK", maximumFractionDigits: 0 },
): string => (ore / 100).toLocaleString("nb-NO", opts);

/** VAT rate as a number (e.g. 25 for 25%). */
export const getVatRate = (company: CompanySettings | null): number =>
  company?.default_vat_rate != null ? Number(company.default_vat_rate) : 25;

/** VAT rate as a multiplier (e.g. 0.25). */
export const getVatMultiplier = (company: CompanySettings | null): number =>
  getVatRate(company) / 100;

/** Format a date according to company's date_format setting. */
export const formatDate = (
  date: Date | string,
  company: CompanySettings | null,
  opts?: { withTime?: boolean }
): string => {
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "";

  const fmt = company?.date_format || "DD.MM.YYYY";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = String(d.getFullYear());

  let dateStr: string;
  switch (fmt) {
    case "YYYY-MM-DD": dateStr = `${yyyy}-${mm}-${dd}`; break;
    case "DD-MM-YYYY": dateStr = `${dd}-${mm}-${yyyy}`; break;
    case "MM/DD/YYYY": dateStr = `${mm}/${dd}/${yyyy}`; break;
    case "DD/MM/YYYY": dateStr = `${dd}/${mm}/${yyyy}`; break;
    case "DD.MM.YYYY":
    default:           dateStr = `${dd}.${mm}.${yyyy}`; break;
  }

  if (opts?.withTime) {
    const hh = String(d.getHours()).padStart(2, "0");
    const min = String(d.getMinutes()).padStart(2, "0");
    return `${dateStr} ${hh}:${min}`;
  }
  return dateStr;
};

/** Format a reference number with the company's prefix, e.g. "REP-12345". */
export const formatRefNumber = (
  ref: string,
  company: CompanySettings | null
): string => {
  const prefix = company?.repair_number_prefix?.trim();
  return prefix ? `${prefix}${ref}` : ref;
};
